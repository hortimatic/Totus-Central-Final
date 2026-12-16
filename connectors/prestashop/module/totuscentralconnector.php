<?php
/** Totus Central native capability. No front-office payment option or POS UI. */
if (!defined('_PS_VERSION_')) { exit; }
foreach(['Protocol','OrderGridPerformance','NativeCompatibility','JournalSchema','PdoJournal','PdoNativeEffect','CommandRunner','NativeEffectHandler','NativeOrderLineNames','NativeCartQuote','NativeCartAdjustments','NativeLineAdjustments','NativeSaleNote','NativeCustomers','NativeOwnedCarts','NativePaidPickup','NativeSale','NativeReturns','NativeInventory','NativeBarcodes','NativeBarcodeIntents','NativeBarcodeEffect','NativeCatalogueIndex','NativeCatalogue','CatalogueNotifications','NativeDocuments','NativeBilling','NativeSetup','NativeRuntime'] as $file)
    require_once __DIR__.'/src/'.$file.'.php';
class Totuscentralconnector extends PaymentModule
{
    private static int $nativeCommandDepth=0;
    private static bool $directoryCompatibility=false;
    public function beginNativeCommand(): void{self::$nativeCommandDepth++;}
    public function endNativeCommand(): void{self::$nativeCommandDepth=max(0,self::$nativeCommandDepth-1);}
    public function hookActionEmailSendBefore(){return self::$nativeCommandDepth===0;}
    protected function getEmailTemplateContent($template_name,$mail_type,$var)
    {
        // Native validateOrder prepares the email before Mail::Send hooks run.
        // Counter sales use Central's receipts; do not invoke storefront theme
        // rendering or its presentation hooks for an email we will not send.
        if(self::$nativeCommandDepth>0)return '';
        return parent::getEmailTemplateContent($template_name,$mail_type,$var);
    }
    public function getOrderShippingCost($cart,$shippingCost){return self::$nativeCommandDepth>0?0:false;}
    public function getOrderShippingCostExternal($cart){return self::$nativeCommandDepth>0?0:false;}
    public function __construct()
    {
        $this->name='totuscentralconnector';$this->tab='administration';$this->version='0.2.19';$this->author='Totus Central';
        $this->bootstrap=true;$this->need_instance=1;$this->ps_versions_compliancy=['min'=>'8.0.0','max'=>'8.99.99'];
        parent::__construct();$this->displayName='Totus Central · capacidad nativa';
        $this->description='Pedidos del mostrador de Totus Central. Sin interfaz de caja ni opción de pago en la web.';
    }
    public function install()
    {
        if(!version_compare(_PS_VERSION_,'8.0.0','>=') || !version_compare(_PS_VERSION_,'9.0.0','<') || !(Db::getInstance()->getLink() instanceof PDO))return false;
        if(!parent::install() || !$this->registerHook('addWebserviceResources') || !$this->registerHook('actionEmailSendBefore') || !$this->registerHook('actionOrderGridQueryBuilderModifier') || !$this->registerHook('displayBackOfficeHeader'))return false;
        return $this->ensureOwnStorage();
    }
    public function ensureOwnStorage(): bool
    {
        if(function_exists('opcache_reset')){@opcache_reset();}
        if((int)$this->id<=0)return false;
        foreach([
            TotusCentralConnector\JournalSchema::mysql(_DB_PREFIX_.'totus_tpv_journal'),
            TotusCentralConnector\PdoNativeEffect::mysqlSchema(_DB_PREFIX_.'totus_tpv_effects'),
            TotusCentralConnector\NativeOwnedCarts::mysqlSchema(_DB_PREFIX_.'totus_tpv_carts'),
            TotusCentralConnector\NativeReturns::mysqlSchema(_DB_PREFIX_.'totus_tpv_returns'),
            TotusCentralConnector\NativeSetup::mysqlSchema(_DB_PREFIX_.'totus_tpv_settings'),
            TotusCentralConnector\NativeCatalogueIndex::mysqlSchema(_DB_PREFIX_.'totus_tpv_catalogue_index'),
            TotusCentralConnector\NativeBarcodeIntents::mysqlSchema(_DB_PREFIX_.'totus_tpv_barcode_intents'),
        ] as $sql)if(!Db::getInstance()->execute(str_replace('CREATE TABLE ','CREATE TABLE IF NOT EXISTS ',$sql)))return false;
        TotusCentralConnector\NativeOwnedCarts::ensureCommercialStorage(Db::getInstance()->getLink(),_DB_PREFIX_.'totus_tpv_carts');
        if(!Configuration::get('TOTUS_TPV_INSTALLATION_ID')){
            $hex=bin2hex(random_bytes(16));$id=substr($hex,0,8).'-'.substr($hex,8,4).'-4'.substr($hex,13,3).'-8'.substr($hex,17,3).'-'.substr($hex,20,12);
            if(!Configuration::updateValue('TOTUS_TPV_INSTALLATION_ID',$id))return false;
        }
        $statement=Db::getInstance()->getLink()->prepare('INSERT IGNORE INTO `'._DB_PREFIX_.'totus_tpv_settings` (installation_id,shop_id) VALUES (?,?)');
        foreach(Shop::getShops(true,null,true) as $id)if(!$statement->execute([Configuration::get('TOTUS_TPV_INSTALLATION_ID'),(int)$id]))return false;
        // Native hook registration can retain a negative cache entry during
        // this same installation request. Observe persisted bindings directly
        // before invoking the native registration API for missing shops only.
        $shops=array_map('intval',Shop::getCompleteListOfShopsID());
        $registered=Db::getInstance()->getLink()->prepare('SELECT hm.id_shop FROM `'._DB_PREFIX_.'hook_module` hm JOIN `'._DB_PREFIX_.'hook` h ON h.id_hook=hm.id_hook WHERE hm.id_module=? AND h.name=?');
        foreach(['actionObjectAddAfter','actionObjectUpdateAfter','actionObjectDeleteAfter','actionUpdateQuantity','actionAfterUpdateProductFormHandler','actionAfterCreateProductFormHandler','actionCategoryAdd','actionCategoryUpdate','actionCategoryDelete','actionValidateOrder','actionOrderStatusPostUpdate'] as $hook){
            $registered->execute([(int)$this->id,$hook]);$missing=array_values(array_diff($shops,array_map('intval',$registered->fetchAll(PDO::FETCH_COLUMN))));
            if($missing&&!$this->registerHook($hook,$missing))return false;
        }
        $outboxTable=_DB_PREFIX_.'totus_catalogue_outbox';
        if(!Db::getInstance()->execute('CREATE TABLE IF NOT EXISTS `'.$outboxTable.'` (
            shop_id INT UNSIGNED NOT NULL, product_id INT UNSIGNED NOT NULL,
            mask INT UNSIGNED NOT NULL DEFAULT 0, revision CHAR(32) NOT NULL,
            PRIMARY KEY (shop_id,product_id)
        ) ENGINE=InnoDB'))return false;
        try{
            $colCheck=Db::getInstance()->executeS('SHOW COLUMNS FROM `'.$outboxTable.'` LIKE \'mask\'');
            if(empty($colCheck)){
                Db::getInstance()->execute('ALTER TABLE `'.$outboxTable.'` ADD COLUMN mask INT UNSIGNED NOT NULL DEFAULT 0 AFTER product_id');
            }
        }catch(Throwable $error){$this->logTotusError('install.outbox_mask_column',$error);}
        // Installation alone never activates an order route or creates customers.
        return true;
    }
    public function hookActionObjectAddAfter(array $params): void{$this->catalogueChanged($params['object']??null,'add');}
    public function hookActionObjectUpdateAfter(array $params): void{$this->catalogueChanged($params['object']??null,'update');}
    public function hookActionObjectDeleteAfter(array $params): void{$this->catalogueChanged($params['object']??null,'delete');}
    public function hookActionProductSave(array $params): void
    {
        $product=(int)($params['id_product']??($params['product']->id??0));
        if($product<1)return;
        $shop=(int)$this->context->shop->id;
        if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_ENABLED')||!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_PRODUCTS'))return;
        $this->queueProductNotification($shop,$product,0);
    }
    public function hookActionAfterUpdateProductFormHandler(array $params): void
    {
        $product=(int)($params['id']??0);
        if($product<1)return;
        $shop=(int)$this->context->shop->id;
        if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_ENABLED')||!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_PRODUCTS'))return;
        $this->queueProductNotification($shop,$product,0);
    }
    public function hookActionAfterCreateProductFormHandler(array $params): void
    {
        $this->hookActionAfterUpdateProductFormHandler($params);
    }
    public function hookActionCategoryAdd(array $params): void{$this->queueMaskIfEnabled(1);}
    public function hookActionCategoryUpdate(array $params): void{$this->queueMaskIfEnabled(1);}
    public function hookActionCategoryDelete(array $params): void{$this->queueMaskIfEnabled(1);}
    public function hookActionValidateOrder(array $params): void{$this->queueMaskIfEnabled(16);}
    public function hookActionOrderStatusPostUpdate(array $params): void{$this->queueMaskIfEnabled(16);}
    private function queueMaskIfEnabled(int $mask): void
    {
        try{$this->nativeProfile();}catch(Throwable $error){return;}
        $shop=(int)$this->context->shop->id;
        if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_ENABLED')||!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_DIRECTORY_ORDERS'))return;
        $this->queueProductNotification($shop,0,$mask);
    }
    public function hookActionUpdateQuantity(array $params): void
    {
        $product=(int)($params['id_product']??0);
        if($product<1)return;
        $shop=(int)$this->context->shop->id;
        if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_ENABLED')||!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_STOCK'))return;
        $this->queueProductNotification($shop,$product,0);
    }
    private function notifySetting(int $shop, string $key): bool
    {
        $val=Configuration::get($key,null,null,$shop);
        return $val===false||$val===''||$val==='1';
    }
    private function logTotusError(string $scope, Throwable $error, array $context = []): void
    {
        $line='[totuscentralconnector] '.$scope.': '.$error->getMessage().($context?' '.json_encode($context):'');
        error_log($line);
        try{if(class_exists('PrestaShopLogger'))PrestaShopLogger::addLog($line,3,(int)$error->getCode(),'TotusCentralConnector',0,true);}catch(Throwable $ignored){error_log('[totuscentralconnector] log: '.$ignored->getMessage());}
    }
    // Revisión = hash del contenido real (producto, stock, precios específicos). Mismo contenido => misma revisión,
    // así los hooks redundantes se funden en un solo aviso y Central no ve cambios falsos.
    private function catalogueRevision($db, int $shop, int $product, int $mask): string
    {
        try{
            if($product>0){
                $q=$db->prepare('SELECT CONCAT_WS(\'|\',ps.price,ps.wholesale_price,ps.active,ps.id_category_default,ps.date_upd,'
                    .'(SELECT COALESCE(SUM(sa.quantity),0) FROM `'._DB_PREFIX_.'stock_available` sa WHERE sa.id_product=ps.id_product AND (sa.id_shop=ps.id_shop OR sa.id_shop=0)),'
                    .'(SELECT COALESCE(GROUP_CONCAT(CONCAT_WS(\':\',sp.id_specific_price,sp.id_product_attribute,sp.id_shop,sp.price,sp.from_quantity,sp.reduction,sp.reduction_type,sp.reduction_tax,sp.from,sp.to) ORDER BY sp.id_specific_price),\'\') FROM `'._DB_PREFIX_.'specific_price` sp WHERE sp.id_product=ps.id_product AND sp.id_cart=0),'
                    .'(SELECT COALESCE(GROUP_CONCAT(CONCAT_WS(\':\',pl.id_lang,MD5(CONCAT_WS(\'|\',pl.name,pl.description_short,pl.description,pl.link_rewrite,pl.meta_title,pl.meta_description))) ORDER BY pl.id_lang),\'\') FROM `'._DB_PREFIX_.'product_lang` pl WHERE pl.id_product=ps.id_product AND pl.id_shop=ps.id_shop),'
                    .'(SELECT COALESCE(GROUP_CONCAT(CONCAT_WS(\':\',i.id_image,i.position,i.cover) ORDER BY i.id_image),\'\') FROM `'._DB_PREFIX_.'image` i WHERE i.id_product=ps.id_product),'
                    .'(SELECT COUNT(*) FROM `'._DB_PREFIX_.'product_attribute` pa WHERE pa.id_product=ps.id_product)) FROM `'._DB_PREFIX_.'product_shop` ps WHERE ps.id_product=? AND ps.id_shop=?');
                $q->execute([$product,$shop]);
                $content=$q->fetchColumn();
                return substr(hash('sha256',$shop.'|'.$product.'|'.($content===false?'deleted':$content)),0,32);
            }
        }catch(Throwable $error){$this->logTotusError('outbox.revision_hash',$error,['shop'=>$shop,'product'=>$product]);}
        // Avisos de directorio/pedidos (producto 0): misma máscara dentro de la misma ventana de 60 s = mismo aviso.
        return substr(hash('sha256',$shop.'|'.$product.'|'.$mask.'|'.intdiv(time(),60)),0,32);
    }
    private function queueProductNotification(int $shop, int $product, int $mask = 0): void
    {
        if($product<0||($product===0&&$mask<1))return;
        try {
            $this->nativeProfile();
            Configuration::updateValue('TOTUS_TPV_CATALOGUE_EPOCH',bin2hex(random_bytes(16)));
            if(!$this->catalogueBinding($shop))return;
            $db=Db::getInstance()->getLink();
            $revision=$this->catalogueRevision($db,$shop,$product,$mask);
            if($product===0){
                $insert=$db->prepare('INSERT INTO `'._DB_PREFIX_.'totus_catalogue_outbox` (shop_id,product_id,mask,revision) VALUES (?,0,?,?) ON DUPLICATE KEY UPDATE mask=mask|VALUES(mask),revision=VALUES(revision)');
                $insert->execute([$shop,$mask,$revision]);
            }else{
                $insert=$db->prepare('INSERT INTO `'._DB_PREFIX_.'totus_catalogue_outbox` (shop_id,product_id,mask,revision) VALUES (?,?,0,?) ON DUPLICATE KEY UPDATE revision=VALUES(revision)');
                $insert->execute([$shop,$product,$revision]);
            }
            if(!$db->inTransaction())$this->flushCatalogueNotification($shop);
        } catch (Throwable $error) {
            // Un aviso fallido nunca bloquea el guardado del producto, pero queda registrado.
            $this->logTotusError('outbox.queue_notification',$error,['shop'=>$shop,'product'=>$product,'mask'=>$mask]);
        }
    }
    private function catalogueChanged($object, string $action = 'update'): void
    {
        if(!is_object($object))return;
        if(is_a($object,'SpecificPriceCore')&&(int)($object->id_cart??0)>0)return;
        if(is_a($object,'ConfigurationCore')&&str_starts_with((string)($object->name??''),'TOTUS_TPV_'))return;
        $relevant=false;foreach(['ProductCore','CombinationCore','StockAvailableCore','ImageCore','SpecificPriceCore','ProductSupplierCore',
            'CategoryCore','AttributeGroupCore','AttributeCore','ProductAttributeCore','FeatureCore','FeatureValueCore','TagCore',
            'ManufacturerCore','SupplierCore','SpecificPriceRuleCore','GroupCore','GroupReductionCore',
            'OrderCore','OrderDetailCore','OrderHistoryCore','OrderInvoiceCore','OrderSlipCore','OrderReturnCore','OrderPaymentCore','OrderCarrierCore',
            'CustomerCore','AddressCore','TaxCore','TaxRuleCore','TaxRulesGroupCore','CurrencyCore','CountryCore','StateCore','ConfigurationCore'] as $class)
            if(is_a($object,$class)){$relevant=true;break;}
        if(!$relevant)return;
        try{$this->nativeProfile();}catch(Throwable $error){return;}
        // Only an owned presentation-cache epoch changes. Never rewrite a native
        // price, order, stock record or third-party configuration from this hook.
        Configuration::updateValue('TOTUS_TPV_CATALOGUE_EPOCH',bin2hex(random_bytes(16)));
        $shop=(int)$this->context->shop->id;
        if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_ENABLED'))return;
        if($action==='delete'&&!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_DELETES'))return;
        $product=0;$mask=0;
        if(is_a($object,'ProductCore')){
            if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_PRODUCTS'))return;
            $product=(int)$object->id;
        }elseif(is_a($object,'CombinationCore')){
            if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_COMBINATIONS'))return;
            $product=(int)$object->id_product;
        }elseif(is_a($object,'StockAvailableCore')){
            if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_STOCK'))return;
            $product=(int)$object->id_product;
        }elseif(is_a($object,'SpecificPriceCore')){
            if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_PRICES'))return;
            $product=(int)$object->id_product;
        }elseif(is_a($object,'ImageCore')||is_a($object,'ProductSupplierCore')){
            if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_PRODUCTS'))return;
            $product=(int)$object->id_product;
        }elseif(is_a($object,'CategoryCore')){
            if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_DIRECTORY_ORDERS'))return;
            $mask=1;
        }elseif(is_a($object,'AttributeGroupCore')||is_a($object,'AttributeCore')||is_a($object,'ProductAttributeCore')||is_a($object,'FeatureCore')||is_a($object,'FeatureValueCore')||is_a($object,'TagCore')){
            if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_DIRECTORY_ORDERS'))return;
            $mask=2;
        }elseif(is_a($object,'ManufacturerCore')||is_a($object,'SupplierCore')){
            if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_DIRECTORY_ORDERS'))return;
            $mask=4;
        }elseif(is_a($object,'TaxCore')||is_a($object,'TaxRuleCore')||is_a($object,'TaxRulesGroupCore')||is_a($object,'CurrencyCore')||is_a($object,'GroupCore')||is_a($object,'GroupReductionCore')||is_a($object,'SpecificPriceRuleCore')){
            if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_DIRECTORY_ORDERS'))return;
            $mask=8;
        }elseif(is_a($object,'CustomerCore')||is_a($object,'AddressCore')||is_a($object,'OrderCore')||is_a($object,'OrderDetailCore')||is_a($object,'OrderHistoryCore')||is_a($object,'OrderInvoiceCore')||is_a($object,'OrderSlipCore')||is_a($object,'OrderReturnCore')||is_a($object,'OrderPaymentCore')||is_a($object,'OrderCarrierCore')){
            if(!$this->notifySetting($shop,'TOTUS_TPV_NOTIFY_DIRECTORY_ORDERS'))return;
            $mask=16;
        }
        if($product<1&&$mask<1)return;
        $this->queueProductNotification($shop,$product,$mask);
    }
    public function uninstall()
    {
        // Preserve owned receipts, installation identity and native financial
        // history for recovery/reinstallation. No DROP or order removal.
        return parent::uninstall();
    }
    public function hookActionOrderGridQueryBuilderModifier(array $params): void
    {
        // The installed QA connector must never alter another installation.
        try{$this->nativeProfile();}catch(Throwable $error){return;}
        TotusCentralConnector\OrderGridPerformance::apply($params['search_query_builder']??null,$params['search_criteria']??null,_DB_PREFIX_);
    }
    private function catalogueBinding(int $shop): ?array
    {
        $raw=Configuration::get('TOTUS_TPV_CATALOGUE_BINDING',null,null,$shop);
        return $raw?json_decode((string)$raw,true,8,JSON_THROW_ON_ERROR):null;
    }

    private function flushCatalogueNotification(int $shop, int $limit = 15): int
    {
        $binding=$this->catalogueBinding($shop);
        if(!$binding)return 0;
        $db=Db::getInstance()->getLink();
        $table='`'._DB_PREFIX_.'totus_catalogue_outbox`';
        $read=$db->prepare('SELECT product_id,mask,revision FROM '.$table.' WHERE shop_id=? ORDER BY product_id=0 DESC, product_id LIMIT '.max(1,min(50,$limit)));
        $read->execute([$shop]);
        $rows=$read->fetchAll(PDO::FETCH_ASSOC);
        if(!$rows)return 0;
        $installation=(string)Configuration::get('TOTUS_TPV_INSTALLATION_ID');
        $ack=$db->prepare('DELETE FROM '.$table.' WHERE shop_id=? AND product_id=? AND revision=?');
        $sent=0;$deadline=microtime(true)+4.0;
        foreach($rows as $next){
            if(microtime(true)>$deadline)break;
            $pid=(int)$next['product_id'];
            $mask=(int)($next['mask']??0);
            $body=TotusCentralConnector\CatalogueNotifications::payload($binding,$installation,$shop,$pid,$next['revision'],time(),$mask);
            if(!TotusCentralConnector\CatalogueNotifications::send($binding,$body))break;
            $ack->execute([$shop,$pid,$next['revision']]);
            $sent++;
        }
        return $sent;
    }

    public function outboxSnapshot(int $shop): array
    {
        $db=Db::getInstance()->getLink();
        $table='`'._DB_PREFIX_.'totus_catalogue_outbox`';
        $read=$db->prepare('SELECT product_id,mask,revision FROM '.$table.' WHERE shop_id=? ORDER BY product_id=0 DESC, product_id LIMIT 50');
        $read->execute([$shop]);
        $rows=$read->fetchAll(PDO::FETCH_ASSOC);
        $cnt=$db->prepare('SELECT COUNT(*) FROM '.$table.' WHERE shop_id=?');
        $cnt->execute([$shop]);
        return ['ok'=>true,'shop_id'=>$shop,'pending'=>(int)$cnt->fetchColumn(),'items'=>$rows];
    }

    public function flushOutboxFromApi(int $shop, int $limit = 50): array
    {
        $flushed=$this->flushCatalogueNotification($shop,$limit);
        $snap=$this->outboxSnapshot($shop);
        return ['ok'=>true,'shop_id'=>$shop,'flushed'=>$flushed,'remaining'=>$snap['pending']];
    }

    public function healthSnapshot(int $shop): array
    {
        $binding=$this->catalogueBinding($shop);
        $snap=$this->outboxSnapshot($shop);
        return [
            'ok'=>true,
            'module_version'=>$this->version,
            'native_version'=>_PS_VERSION_,
            'shop_id'=>$shop,
            'installation_id'=>(string)Configuration::get('TOTUS_TPV_INSTALLATION_ID'),
            'binding_enabled'=>is_array($binding),
            'outbox_pending'=>$snap['pending'],
            'ws_active'=>(bool)Configuration::get('PS_WEBSERVICE'),
        ];
    }

    public function hookDisplayBackOfficeHeader(): string
    {
        try{$this->flushCatalogueNotification((int)$this->context->shop->id);}catch(Throwable $error){$this->logTotusError('outbox.flush_backoffice',$error);}
        // Fixed diagnostic enum only: no query, customer, filter value or key.
        return '<meta name="totus-orders-plan" content="'.htmlspecialchars(TotusCentralConnector\OrderGridPerformance::$lastStatus,ENT_QUOTES,'UTF-8').'">';
    }
    public function nativeProfile(): array
    {
        TotusCentralConnector\Protocol::ensure(version_compare(_PS_VERSION_,'8.0.0','>=') && version_compare(_PS_VERSION_,'9.0.0','<'),'NATIVE_VERSION_UNSUPPORTED');
        $lab=defined('TOTUS_DISPOSABLE_NATIVE_LAB') && TOTUS_DISPOSABLE_NATIVE_LAB===true;
        $host=strtolower((string)parse_url(Tools::getHttpHost(true),PHP_URL_HOST));
        TotusCentralConnector\Protocol::ensure(($lab && $host==='127.0.0.1') ||
            (!$lab && $host!=='' && Tools::usingSecureMode()),'QA_ORIGIN_REQUIRED');
        $statement=Db::getInstance()->getLink()->prepare('SELECT profile_json FROM `'._DB_PREFIX_.'totus_tpv_settings` WHERE installation_id=? AND shop_id=?');
        $statement->execute([Configuration::get('TOTUS_TPV_INSTALLATION_ID'),(int)Context::getContext()->shop->id]);$raw=$statement->fetchColumn();
        TotusCentralConnector\Protocol::ensure($raw!==false,'SETTINGS_INSTALLATION_MISSING');
        $profile=$raw!==null?json_decode($raw,true,32,JSON_THROW_ON_ERROR):[];
        TotusCentralConnector\Protocol::ensure(is_array($profile),'NATIVE_PROFILE_INVALID');
        return array_merge($profile,[
            'installation_id'=>(string)Configuration::get('TOTUS_TPV_INSTALLATION_ID'),
            'shop_id'=>(int)Context::getContext()->shop->id,
            'currency_id'=>(int)Configuration::get('PS_CURRENCY_DEFAULT'),
            'language_id'=>(int)Configuration::get('PS_LANG_DEFAULT'),
        ]);
    }
    public function hookAddWebserviceResources(): array
    {
        // Native fetch() invokes this hook after authenticating the API key.
        // Its normal resource/method/shop ACL checks remain unchanged.
        if(!self::$directoryCompatibility&&($_SERVER['HTTP_X_TOTUS_CENTRAL_COMPATIBILITY']??'')==='1'&&
            in_array($_SERVER['REQUEST_METHOD']??'',['GET','POST','PUT','PATCH'],true)&&
            preg_match('#^(customers|addresses)(/[1-9][0-9]*)?$#D',(string)($_GET['url']??''))){
            try{$this->nativeProfile();self::$directoryCompatibility=true;
                $restore=TotusCentralConnector\NativeCompatibility::enter();register_shutdown_function($restore);
            }catch(Throwable $error){$this->logTotusError('compat.scope',$error);}
        }
        require_once __DIR__.'/Webservice.php';
        $resources=[];
        foreach(['profile','operations','setup','carts','quotes','sales','returns','stock','catalogue','documents','customers','barcodes','outbox','health'] as $name)$resources['totus_tpv_'.$name]=[
            'description'=>'Totus Central '.$name,'specific_management'=>true,
            'forbidden_method'=>in_array($name,['profile','operations','catalogue','documents','customers','health'],true)?['POST','PUT','PATCH','DELETE']:(in_array($name,['returns','barcodes','outbox'],true)?['PUT','PATCH','DELETE']:['GET','PUT','PATCH','DELETE']),
        ];
        // order_returns (devoluciones de mercancia) no existe en la API nativa de PrestaShop 8.2: se registra solo lectura; order_slip sigue siendo el abono.
        $resources['order_returns']=['description'=>'Customer merchandise returns','class'=>'OrderReturn','forbidden_method'=>['POST','PUT','PATCH','DELETE']];
        // Leyendas de imagen de producto (image_lang.legend): solo GET y PUT; ver TotusProductImageWs en Webservice.php.
        $resources['totus_product_images']=['description'=>'Totus Central product image legends','class'=>'TotusProductImageWs','forbidden_method'=>['POST','PATCH','DELETE']];
        $resources['totus_product_image_png']=['description'=>'Totus Central transparent PNG product image replacement','specific_management'=>true,'forbidden_method'=>['GET','PUT','PATCH','DELETE']];
        return $resources;
    }
    public function getContent()
    {
        $escape=static fn($value)=>htmlspecialchars((string)$value,ENT_QUOTES,'UTF-8');
        $employee=$this->context->employee;
        if(!Validate::isLoadedObject($employee)||!$employee->can('edit','AdminWebservice'))
            return '<div class="alert alert-warning">Necesitas permiso de edición de Webservice para configurar la conexión.</div>';
        try{$profile=$this->nativeProfile();}catch(Throwable $error){
            return '<div class="alert alert-warning">Esta versión requiere HTTPS activo en la tienda y PrestaShop 8.x.</div>';
        }
        // Asegura tablas y hooks nuevos al actualizar el archivo del módulo sin exigir desinstalarlo.
        $this->ensureOwnStorage();
        $token=Tools::getAdminTokenLite('AdminModules');$message='';
        $shop=(int)$this->context->shop->id;
        $installation=(string)Configuration::get('TOTUS_TPV_INSTALLATION_ID');
        $db=Db::getInstance()->getLink();
        $assertPost=static function()use($token){
            TotusCentralConnector\Protocol::ensure($_SERVER['REQUEST_METHOD']==='POST'&&
                is_string(Tools::getValue('totus_token'))&&hash_equals($token,Tools::getValue('totus_token')),'ADMIN_TOKEN_REQUIRED');
        };
        if(Tools::isSubmit('totusSaveNotifyPrefs')){
            try{
                $assertPost();
                foreach(['TOTUS_TPV_NOTIFY_ENABLED','TOTUS_TPV_NOTIFY_PRODUCTS','TOTUS_TPV_NOTIFY_COMBINATIONS','TOTUS_TPV_NOTIFY_STOCK','TOTUS_TPV_NOTIFY_PRICES','TOTUS_TPV_NOTIFY_DELETES','TOTUS_TPV_NOTIFY_DIRECTORY_ORDERS'] as $key){
                    Configuration::updateValue($key,Tools::getValue($key)?'1':'0',false,null,$shop);
                }
                $message='<div class="alert alert-success">Preferencias de avisos guardadas para esta tienda.</div>';
            }catch(Throwable $error){
                $message='<div class="alert alert-danger">No se pudieron guardar las preferencias de avisos.</div>';
            }
        }
        if(Tools::isSubmit('totusBindCatalogue')){
            try {
                $assertPost();
                if($shop<1||(Shop::isFeatureActive()&&Shop::getContext()!==Shop::CONTEXT_SHOP))throw new RuntimeException();
                $binding=TotusCentralConnector\CatalogueNotifications::parseCode((string)Tools::getValue('totus_catalogue_code'),$installation,$shop);
                if(!$this->ensureOwnStorage()||!Configuration::updateValue('TOTUS_TPV_CATALOGUE_BINDING',json_encode($binding,JSON_THROW_ON_ERROR),false,null,$shop))
                    throw new RuntimeException();
                $message='<div class="alert alert-success">Avisos del catálogo vinculados con Totus Central.</div>';
            } catch (Throwable $error) {
                $message='<div class="alert alert-danger">No se ha vinculado la tienda. Comprueba el código TCF1 y que estás en el contexto de tienda correcto.</div>';
            }
        }
        if(Tools::isSubmit('totusUnbindCatalogue')){
            try{
                $assertPost();
                Configuration::deleteByName('TOTUS_TPV_CATALOGUE_BINDING');
                $message='<div class="alert alert-info">Vinculación de avisos retirada de esta tienda.</div>';
            }catch(Throwable $error){
                $message='<div class="alert alert-danger">No se pudo desvincular la tienda.</div>';
            }
        }
        if(Tools::isSubmit('totusFlushOutbox')){
            try{
                $assertPost();
                $sent=$this->flushCatalogueNotification($shop,50);
                $message='<div class="alert alert-success">Sincronización ejecutada: '.$sent.' aviso(s) enviados a Totus Central.</div>';
            }catch(Throwable $error){
                $message='<div class="alert alert-warning">No se pudo completar el envío de la cola.</div>';
            }
        }
        if(Tools::isSubmit('totusSaveTpvPolicy')){
            try{
                $assertPost();
                Configuration::updateValue('TOTUS_TPV_ALLOW_OUT_OF_STOCK',Tools::getValue('TOTUS_TPV_ALLOW_OUT_OF_STOCK')?'1':'0',false,null,$shop);
                Configuration::updateValue('TOTUS_TPV_ALLOW_INACTIVE',Tools::getValue('TOTUS_TPV_ALLOW_INACTIVE')?'1':'0',false,null,$shop);
                $roundTotal=(bool)Tools::getValue('TOTUS_TPV_ROUND_TOTAL');
                Configuration::updateValue('PS_ROUND_TYPE',$roundTotal?'3':'2',false,null,$shop);
                $message='<div class="alert alert-success">Opciones de venta del TPV y redondeo guardadas para esta tienda.</div>';
            }catch(Throwable $error){
                $message='<div class="alert alert-danger">No se pudieron guardar las opciones de venta del TPV.</div>';
            }
        }
        if(Tools::isSubmit('totusGrantNativeAccess')){
            try{
                $assertPost();
                $id=Tools::getValue('totus_account');
                TotusCentralConnector\Protocol::ensure(is_string($id)&&preg_match('/^[1-9][0-9]{0,9}$/D',$id)===1,'API_ACCOUNT_INVALID');
                $allowWrite=(bool)Tools::getValue('totus_allow_catalogue_write');
                $this->grantNativeAccess((int)$id,$allowWrite);
                Configuration::updateValue('TOTUS_TPV_CATALOGUE_WRITE_ENABLED',$allowWrite?'1':'0',false,null,$shop);
                $message='<div class="alert alert-success">Permisos guardados y releídos'.($allowWrite?' (incluye escritura bidireccional de catálogo)':'').'. Los permisos anteriores se conservan.</div>';
            }catch(Throwable $error){
                $codes=['ADMIN_TOKEN_REQUIRED','API_ACCOUNT_INVALID','ADMIN_TRANSACTION_REQUIRED','EXISTING_RESOURCE_UNAVAILABLE','API_PERMISSION_SAVE_FAILED','API_PERMISSION_READBACK_FAILED'];
                $code=str_replace('TOTUS_','',$error->getMessage());
                $code=in_array($code,$codes,true)?$code:'NATIVE_PERMISSION_ERROR';
                $message='<div class="alert alert-danger">No se han aplicado los permisos. Diagnóstico: '.$code.'. Los cambios de esta operación se revierten.</div>';
            }
        }

        $binding=$this->catalogueBinding($shop);
        $outboxCount=0;
        try{
            $q=$db->prepare('SELECT COUNT(*) FROM `'._DB_PREFIX_.'totus_catalogue_outbox` WHERE shop_id=?');
            $q->execute([$shop]);
            $outboxCount=(int)$q->fetchColumn();
        }catch(Throwable $error){$this->logTotusError('outbox.count',$error);}

        $accounts=Db::getInstance()->executeS('SELECT id_webservice_account,description FROM `'._DB_PREFIX_.'webservice_account` WHERE active=1 ORDER BY description,id_webservice_account');
        $selectedAccountId=(int)Tools::getValue('totus_account',0);
        if($selectedAccountId<1&&!empty($accounts))$selectedAccountId=(int)$accounts[0]['id_webservice_account'];
        $options='<option value="">Selecciona la conexión existente</option>';
        foreach($accounts as $account){
            $aid=(int)$account['id_webservice_account'];
            $sel=$aid===$selectedAccountId?' selected':'';
            $options.='<option value="'.$aid.'"'.$sel.'>#'.$aid.' · '.$escape($account['description']).'</option>';
        }
        $permSummary='<span class="label label-default">Sin cuenta seleccionada</span>';
        $hasCatWrite=false;
        if($selectedAccountId>0){
            $pRows=Db::getInstance()->executeS('SELECT resource,method FROM `'._DB_PREFIX_.'webservice_permission` WHERE id_webservice_account='.$selectedAccountId);
            $pMap=[];foreach($pRows as $r)$pMap[$r['resource']][$r['method']]=true;
            $hasTpv=!empty($pMap['totus_tpv_profile']['GET'])&&!empty($pMap['totus_tpv_sales']['POST']);
            $hasCatRead=!empty($pMap['products']['GET'])&&!empty($pMap['combinations']['GET'])&&!empty($pMap['stock_availables']['GET']);
            $hasCatWrite=!empty($pMap['products']['POST'])&&!empty($pMap['products']['PUT'])&&!empty($pMap['products']['DELETE'])&&!empty($pMap['stock_availables']['PUT']);
            $permSummary=($hasTpv?'<span class="label label-success">TPV Nativo OK</span> ':'<span class="label label-warning">TPV Nativo pendiente</span> ')
                .($hasCatRead?'<span class="label label-success">Lectura Catálogo OK</span> ':'<span class="label label-warning">Lectura Catálogo pendiente</span> ')
                .($hasCatWrite?'<span class="label label-success">Escritura Bidireccional OK</span>':'<span class="label label-info">Solo lectura de catálogo</span>');
        }
        $writeChecked=$hasCatWrite||Configuration::get('TOTUS_TPV_CATALOGUE_WRITE_ENABLED',null,null,$shop)==='1';
        $chk=fn(string $k)=>$this->notifySetting($shop,$k)?' checked':'';

        $statusPanel='<section class="panel"><div class="panel-heading"><i class="icon-cogs"></i> Estado del conector Totus Central · v'.$escape($this->version).'</div>'.
            '<div class="row"><div class="col-md-3"><strong>Instalación</strong><br><code>'.$escape($installation).'</code></div>'.
            '<div class="col-md-2"><strong>Tienda</strong><br>#'.$shop.' · '.$escape($this->context->shop->name).'</div>'.
            '<div class="col-md-2"><strong>HTTPS / Webservice</strong><br>'.(Tools::usingSecureMode()?'<span class="label label-success">HTTPS activo</span>':'<span class="label label-danger">Sin HTTPS</span>').' '.(Configuration::get('PS_WEBSERVICE')?'<span class="label label-success">API ON</span>':'<span class="label label-danger">API OFF</span>').'</div>'.
            '<div class="col-md-3"><strong>Avisos a Central</strong><br>'.($binding?'<span class="label label-success">Vinculado</span> <small>('.$escape(substr($binding['subscription'],0,8)).'…)</small>':'<span class="label label-warning">No vinculado</span>').'</div>'.
            '<div class="col-md-2"><strong>Cola outbox</strong><br><span class="badge">'.$outboxCount.'</span> pendientes</div></div></section>';

        $prefsPanel='<section class="panel"><div class="panel-heading"><i class="icon-refresh"></i> Sincronización automática (PrestaShop → Totus Central)</div>'.
            '<p class="help-block">Elige qué cambios realizados en PrestaShop se notifican al instante a Totus Central.</p>'.
            '<form method="post" class="form-horizontal"><input type="hidden" name="totus_token" value="'.$escape($token).'">'.
            '<div class="checkbox"><label><input type="checkbox" name="TOTUS_TPV_NOTIFY_ENABLED" value="1"'.$chk('TOTUS_TPV_NOTIFY_ENABLED').'> <strong>Activar envío automático de avisos a Totus Central</strong></label></div>'.
            '<div class="row" style="margin:10px 0 14px 16px;">'.
            '<div class="col-sm-4"><label class="checkbox-inline"><input type="checkbox" name="TOTUS_TPV_NOTIFY_PRODUCTS" value="1"'.$chk('TOTUS_TPV_NOTIFY_PRODUCTS').'> Productos e imágenes (alta y edición)</label></div>'.
            '<div class="col-sm-4"><label class="checkbox-inline"><input type="checkbox" name="TOTUS_TPV_NOTIFY_COMBINATIONS" value="1"'.$chk('TOTUS_TPV_NOTIFY_COMBINATIONS').'> Combinaciones / variantes</label></div>'.
            '<div class="col-sm-4"><label class="checkbox-inline"><input type="checkbox" name="TOTUS_TPV_NOTIFY_STOCK" value="1"'.$chk('TOTUS_TPV_NOTIFY_STOCK').'> Cambios de stock</label></div>'.
            '<div class="col-sm-4" style="margin-top:6px;"><label class="checkbox-inline"><input type="checkbox" name="TOTUS_TPV_NOTIFY_PRICES" value="1"'.$chk('TOTUS_TPV_NOTIFY_PRICES').'> Precios específicos y ofertas</label></div>'.
            '<div class="col-sm-4" style="margin-top:6px;"><label class="checkbox-inline"><input type="checkbox" name="TOTUS_TPV_NOTIFY_DELETES" value="1"'.$chk('TOTUS_TPV_NOTIFY_DELETES').'> Eliminación de productos</label></div>'.
            '<div class="col-sm-8" style="margin-top:6px;"><label class="checkbox-inline"><input type="checkbox" name="TOTUS_TPV_NOTIFY_DIRECTORY_ORDERS" value="1"'.$chk('TOTUS_TPV_NOTIFY_DIRECTORY_ORDERS').'> Categorías, marcas, proveedores, atributos, clientes y pedidos</label></div>'.
            '</div><button type="submit" name="totusSaveNotifyPrefs" value="1" class="btn btn-default">Guardar preferencias de avisos</button></form>'.
            '<hr><form method="post" class="form-inline"><input type="hidden" name="totus_token" value="'.$escape($token).'">'.
            '<div class="form-group" style="margin-right:8px;"><label>Código de vinculación (generado en Totus Central → APIs) <input type="password" class="form-control" name="totus_catalogue_code" placeholder="TCF1...." autocomplete="off" style="min-width:260px;"></label></div> '.
            '<button type="submit" name="totusBindCatalogue" value="1" class="btn btn-primary">'.($binding?'Actualizar vinculación':'Vincular avisos').'</button> '.
            ($binding?'<button type="submit" name="totusFlushOutbox" value="1" class="btn btn-success">Sincronizar cola ahora ('.$outboxCount.')</button> <button type="submit" name="totusUnbindCatalogue" value="1" class="btn btn-link text-danger">Desvincular</button>':'').
            '</form></section>';

        $wsPanel='<section class="panel"><div class="panel-heading"><i class="icon-key"></i> Cuenta Webservice y Permisos Bidireccionales (Totus Central ↔ PrestaShop)</div>'.
            '<p>Estado actual de la cuenta seleccionada: '.$permSummary.'</p>'.
            '<form method="post"><input type="hidden" name="totus_token" value="'.$escape($token).'">'.
            '<div class="form-group"><label>Cuenta Webservice <select name="totus_account" class="form-control" style="max-width:420px;" required>'.$options.'</select></label></div>'.
            '<div class="checkbox" style="margin-bottom:12px;"><label><input type="checkbox" name="totus_allow_catalogue_write" value="1"'.($writeChecked?' checked':'').'> <strong>Permitir escritura bidireccional de catálogo</strong> (autoriza crear, modificar y eliminar productos, combinaciones, stock, precios específicos, categorías e imágenes desde Totus Central)</label></div>'.
            '<button type="submit" name="totusGrantNativeAccess" value="1" class="btn btn-primary">Guardar permisos del conector</button></form></section>';

        $tpvAllowOos=Configuration::get('TOTUS_TPV_ALLOW_OUT_OF_STOCK',null,null,$shop)!=='0';
        $tpvAllowInactive=Configuration::get('TOTUS_TPV_ALLOW_INACTIVE',null,null,$shop)!=='0';
        $tpvRoundTotal=(int)Configuration::get('PS_ROUND_TYPE',null,null,$shop)===3;
        $tpvPolicyPanel='<section class="panel"><div class="panel-heading"><i class="icon-shopping-cart"></i> Reglas de venta en TotusTPV (stock negativo, desactivados y redondeo)</div>'.
            '<form method="post"><input type="hidden" name="totus_token" value="'.$escape($token).'">'.
            '<div class="checkbox"><label><input type="checkbox" name="TOTUS_TPV_ALLOW_OUT_OF_STOCK" value="1"'.($tpvAllowOos?' checked':'').'> <strong>Permitir vender sin stock (stock negativo)</strong> en TotusTPV</label></div>'.
            '<div class="checkbox"><label><input type="checkbox" name="TOTUS_TPV_ALLOW_INACTIVE" value="1"'.($tpvAllowInactive?' checked':'').'> <strong>Permitir vender productos desactivados</strong> en TotusTPV</label></div>'.
            '<div class="checkbox" style="margin-bottom:12px;"><label><input type="checkbox" name="TOTUS_TPV_ROUND_TOTAL" value="1"'.($tpvRoundTotal?' checked':'').'> <strong>Redondear sobre el total del pedido (PS_ROUND_TYPE = 3)</strong> para evitar descuadres de 1 céntimo entre líneas y total al cobrar en TPV</label></div>'.
            '<button type="submit" name="totusSaveTpvPolicy" value="1" class="btn btn-primary">Guardar reglas de TPV</button></form></section>';

        return $message.$statusPanel.$tpvPolicyPanel.$prefsPanel.$wsPanel;
    }
    private function grantNativeAccess(int $accountId, bool $allowCatalogueWrite = false): void
    {
        $db=Db::getInstance()->getLink();TotusCentralConnector\Protocol::ensure($db instanceof PDO&&!$db->inTransaction(),'ADMIN_TRANSACTION_REQUIRED');
        $db->beginTransaction();
        try{
            $lock=$db->prepare('SELECT id_webservice_account FROM `'._DB_PREFIX_.'webservice_account` WHERE id_webservice_account=? AND active=1 FOR UPDATE');
            $lock->execute([$accountId]);TotusCentralConnector\Protocol::ensure((int)$lock->fetchColumn()===$accountId,'API_ACCOUNT_INVALID');
            $read=$db->prepare('SELECT resource,method FROM `'._DB_PREFIX_.'webservice_permission` WHERE id_webservice_account=? ORDER BY resource,method');
            $read->execute([$accountId]);$before=$read->fetchAll(PDO::FETCH_ASSOC);$permissions=[];
            $resources=WebserviceRequest::getResources();
            foreach(['profile'=>['GET'],'operations'=>['GET'],'setup'=>['POST'],'carts'=>['POST'],
                'quotes'=>['POST'],'sales'=>['POST'],'returns'=>['GET','POST'],'stock'=>['POST'],'catalogue'=>['GET'],'documents'=>['GET'],'customers'=>['GET'],'barcodes'=>['GET','POST'],'outbox'=>['GET','POST'],'health'=>['GET']] as $resource=>$methods)
                foreach($methods as $method)$permissions['totus_tpv_'.$resource][$method]=true;
            foreach(['carts','customers','addresses','products','combinations','stock_availables','currencies','languages',
                'carriers','orders','order_details','order_states','order_payments','order_histories','order_invoices','order_slip','order_returns','order_carriers','order_cart_rules','employees','stores','countries','states','groups'] as $resource)$permissions[$resource]['GET']=true;
            foreach(['customers','addresses'] as $resource)foreach(['POST','PUT'] as $method)$permissions[$resource][$method]=true;
            $permissions['customers']['PATCH']=true;
            if($allowCatalogueWrite){
                foreach(['categories','product_options','product_option_values','product_features','product_feature_values','manufacturers','suppliers','tags','taxes','tax_rules','tax_rule_groups','specific_prices','specific_price_rules','product_suppliers','images','shops'] as $resource)$permissions[$resource]['GET']=true;
                foreach(['products','combinations','images','specific_prices','categories','manufacturers','suppliers','product_options','product_option_values','product_features','product_feature_values','tags','product_suppliers'] as $resource)foreach(['POST','PUT','DELETE'] as $method)$permissions[$resource][$method]=true;
                $permissions['stock_availables']['PUT']=true;
                foreach(['GET','PUT'] as $method)$permissions['totus_product_images'][$method]=true;
                $permissions['totus_product_image_png']['POST']=true;
            }
            $optionalResources=['order_histories','order_invoices','order_slip','order_returns','order_carriers','order_cart_rules','employees','stores','specific_price_rules','product_suppliers','totus_product_images','totus_product_image_png'];
            $actual=[];foreach($before as $row)$actual[$row['resource']][]=$row['method'];
            foreach($permissions as $resource=>$methods){
                if(!isset($resources[$resource])){
                    if(in_array($resource,$optionalResources,true))continue;
                    TotusCentralConnector\Protocol::ensure(false,'EXISTING_RESOURCE_UNAVAILABLE');
                }
                foreach(array_keys($methods) as $method){
                    if(in_array($method,$actual[$resource]??[],true))continue;
                    $sql='INSERT INTO `'._DB_PREFIX_."webservice_permission` (resource,method,id_webservice_account) VALUES ('".pSQL($resource)."','".pSQL($method)."',".$accountId.')';
                    TotusCentralConnector\Protocol::ensure(Db::getInstance()->execute($sql),'API_PERMISSION_SAVE_FAILED');
                }
            }
            $read->execute([$accountId]);$rows=$read->fetchAll(PDO::FETCH_ASSOC);$actual=[];
            foreach($rows as $row)$actual[$row['resource']][]=$row['method'];
            foreach($before as $row)TotusCentralConnector\Protocol::ensure(in_array($row['method'],$actual[$row['resource']]??[],true),'API_PERMISSION_READBACK_FAILED');
            foreach($permissions as $resource=>$methods){
                if(!isset($resources[$resource])&&in_array($resource,$optionalResources,true))continue;
                foreach(array_keys($methods) as $method)
                    TotusCentralConnector\Protocol::ensure(in_array($method,$actual[$resource]??[],true),'API_PERMISSION_READBACK_FAILED');
            }
            $db->commit();
        }catch(Throwable $error){if($db->inTransaction())$db->rollBack();throw $error;}
    }
}

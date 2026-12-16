<?php
if (!defined('_PS_VERSION_')) { exit; }

function upgrade_module_0_2_17($module)
{
    // 0.2.17 registra el recurso totus_product_images (GET/PUT) por hook; solo asegura el almacenamiento propio.
    return $module->ensureOwnStorage();
}

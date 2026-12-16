<?php
if (!defined('_PS_VERSION_')) { exit; }

function upgrade_module_0_2_18($module)
{
    // 0.2.18 corrige el PUT de totus_product_images (id_product no escribible); solo asegura el almacenamiento propio.
    return $module->ensureOwnStorage();
}

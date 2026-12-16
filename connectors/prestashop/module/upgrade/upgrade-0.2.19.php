<?php
if (!defined('_PS_VERSION_')) { exit; }

function upgrade_module_0_2_19($module)
{
    // 0.2.19 registra totus_product_image_png (POST) para conservar PNG transparente al sustituir fotos.
    return $module->ensureOwnStorage();
}

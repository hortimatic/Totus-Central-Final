# 01 · Resumen ejecutivo de Totus Central Final

**8 de diciembre de 2026 · Auditoría de solo lectura**

La web de Final sirve las pantallas y los archivos principales de la carpeta de publicación. Supabase confirma el asistente v53 y la sincronización de catálogo v22. La prioridad es cerrar el acceso indebido a la memoria de IA y después estabilizar la cola de catálogo y el proceso de publicación. La revisión de código, las consultas de metadatos y las pruebas aisladas aportan evidencias distintas. El [anexo técnico](03_PUENTES_ROTOS.md) indica cuáles se verificaron y cuáles siguen pendientes.

| Prioridad | Riesgo y efecto para el negocio |
|---|---|
| 1 · Crítica | **Memoria y chat de la burbuja.** La base concede al rol anónimo cinco funciones privilegiadas que aceptan un correo sin verificar a quién pertenece. Pueden leer o alterar recuerdos e hilos. La auditoría comprobó permisos y definiciones. |
| 2 · Alta | **Catálogo atrasado.** Se observaron 3.945 y después 3.934 entradas pendientes. En la segunda lectura, 3.922 aún no tenían ningún intento registrado. Un cron en verde puede coexistir con precios, productos o existencias por sincronizar. |
| 3 · Alta | **Paquetes incompletos.** El control oficial falla y el barrido final confirma dependencias omitidas en cuatro paquetes. Volver a desplegar desde esos manifiestos puede interrumpir IA y productos. |
| 4 · Alta | **Versiones dispersas.** La fuente tiene cambios locales y la publicación vive en otro repositorio. La referencia de compilación publicada, el último commit y varios paquetes vivos apuntan a revisiones distintas. |
| 5 · Alta | **Fichas incompletas en IA.** Dos lecturas del asistente apuntan al esquema público cuando los datos están en el privado. El historial de sincronización y la foto alternativa pueden faltar sin aviso. |
| 6 · Alta | **Alta desde URL aún abierta.** Los 11 archivos del PR #3 aparecieron en la carpeta local durante la auditoría. GitHub indica que el PR aún no se puede fusionar y falta su registro en Final. Hay que reconciliar la copia local antes de publicar. |
| 7 · Alta | **Cobro, devoluciones y Stock requieren pruebas.** Fallan comprobaciones locales de ajustes de línea, devoluciones o reglas offline, y el humo de Stock no renderiza su lista simulada. El efecto sobre operaciones reales queda por verificar. |
| 8 · Media-alta | **Varias IA y varios presupuestos.** Chat, burbuja y productos comparten piezas, pero tienen rutas, memoria, claves y modelos distintos. El presupuesto de una vía puede quedar indeterminado si falla su lectura. |
| 9 · Media-alta | **Historial de base difícil de reproducir.** Solo 7 identificadores de migración coinciden literalmente entre fuente y Final. Hay equivalencias de nombre con distintas marcas de tiempo que requieren cotejar SQL. |
| 10 · Media-alta | **Mantenimiento a ciegas.** Dos pilotos siguen activos, faltan paquetes en la copia publicada y cientos de pruebas necesitan un entorno de navegador o laboratorio compatible. |

Primera intervención propuesta para Antigravity y Claude. Cerrar y verificar los permisos de memoria en una fase independiente. Después comprobar el avance real del catálogo por tienda y reconstruir una referencia Git capaz de reproducir las versiones activas. La [secuencia de trabajo](05_PLAN_LIMPIEZA.md) incluye controles y condiciones de reversión.


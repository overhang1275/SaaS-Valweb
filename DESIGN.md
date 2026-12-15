# Verifolia · sistema visual

Verifolia administra validaciones documentales y ofrece consultas públicas por código. La interfaz debe ayudar a localizar el estado y la siguiente acción sin alterar permisos, rutas, datos ni procesos existentes.

## Identidad visual

La dirección visual usa verde mineral, marfil y una tipografía sans serif local. El panel combina navegación fija verde con un lienzo salvia; el contenido usa tarjetas claras redondeadas y sombras suaves para separar áreas de trabajo. En móvil, la navegación pasa a una barra compacta y un menú lateral. Los enlaces públicos tienen un diseño propio en dos partes: contexto e ilustración sobre verde profundo, consulta sobre marfil.

| Token | Valor | Uso |
|---|---|---|
| Texto principal | `#1d3731` | Títulos, contenido y acciones |
| Verde profundo | `#183d38` | Navegación y acciones principales |
| Acento | `#347a62` | Enlaces, foco e indicadores |
| Acento suave | `#dceee3` | Selección activa y estados suaves |
| Fondo | `#edf3ee` | Lienzo de la aplicación |
| Superficie | `#fffefa` | Formularios y contenido elevado |
| Borde | `#d6e1d9` | Separación de superficies y controles |
| Texto secundario | `#536960` | Ayuda y metadatos |

Éxito, advertencia y error mantienen colores semánticos y texto explicativo; el color no es la única señal. Los controles conservan foco visible, etiquetas, estados y objetivos táctiles de al menos 44 px.

## Estructura y patrones

- El panel lateral muestra producto, espacio, navegación y sesión. El área de trabajo conserva sus formularios, tablas y estados existentes.
- El resumen presenta conteos reales, validaciones recientes y sus siguientes acciones.
- Los listados administrativos conservan búsqueda GET, filtros, paginación y tablas accesibles.
- El editor mantiene sus pestañas enlazables, formularios montados y contexto de publicación.
- Los enlaces públicos conservan la búsqueda, el acceso de cliente, los resultados y la instalación PWA dentro de su propio diseño. En móvil, el contexto y la consulta se apilan en una columna.
- La instalación PWA y la pantalla sin conexión mantienen el mismo nombre y colores del producto.

## Tipografía, espacio y movimiento

DM Sans local, pesos 400–700. La base de espacio es 4/8 px; el contenido usa gutters adaptables y se apila en móvil. Los controles y superficies usan radios amplios y sombras suaves para separar las áreas de trabajo. Las transiciones son breves y respetan `prefers-reduced-motion`.

Se reutilizan las primitivas de `src/components/ui/` para confirmaciones, ayuda contextual, skeletons y movimiento. No se introducen librerías visuales adicionales.

## Límites

El rediseño cambia presentación y textos de marca. No altera el modelo de permisos, contratos de API, validaciones, almacenamiento, consultas ni el comportamiento del visor. Los estados vacíos, de carga y error siguen mostrando datos honestos y opciones de recuperación.

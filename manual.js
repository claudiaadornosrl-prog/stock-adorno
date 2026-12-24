// ═══════════════════════════════════════════════════════════════════════
//  Stock Adorno · manual.js — Manual de uso (overlay 📖, autoinyectable)
//  🚨 REGLA: cada vez que se agrega o cambia una función del módulo,
//  actualizar la sección correspondiente acá (y bump del ?v= en index.html).
// ═══════════════════════════════════════════════════════════════════════

function _mEsc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function _manualSecciones() {
  // (14-nov-2026) Redistribución sale si el perfil la tiene en el Hub (Permisos); sin permisos cargados, como antes
  const gerente = typeof veo === 'function' ? veo('stock.redistribucion')
    : (typeof esGerente !== 'undefined' && esGerente) || (typeof esAdmin !== 'undefined' && esAdmin);

  const base = [
    { icon: '🧭', titulo: 'La barra de arriba', desc: 'Es igual en todos los módulos: mismo lugar para cada cosa y el color de la moneda del módulo (el mismo del Hub).',
      pasos: ['A la izquierda, la moneda y el nombre del módulo, y al lado tu local. En la computadora, tocando el nombre (Stock ▾) se abre la lista para pasar a otro módulo; al final de esa lista está «Volver al Hub».', 'Al lado van los apartados: Buscar, Listas, Redistribución, Traslados, Hoja de trabajo e Inventario (cada uno ve los que su perfil tiene habilitados en el Hub). Son íconos; al pasar el mouse aparece el nombre, y el apartado en el que estás queda marcado en blanco con su nombre.', 'A la derecha: Salir.', 'En el celular: los apartados están adentro del botón ☰; a la vista quedan 🏠 Hub (volver al Hub) y Salir.', 'En la pestaña de la compu, al lado de "Stock", figura la versión (por ejemplo v89); si Stock está instalado como app, se ve en la barra de la ventana. Si dice "vieja", abajo aparece el cartel para actualizar.', '¿Dudas? Preguntale a Clodi (el botón de abajo a la derecha): sabe todo lo que dice este manual.', '🙈 Si no querés ver a Clodi, tocá el ojo tachado arriba de su panel. Para volver a verla, tocá la pestañita del borde derecho. Queda guardado en ese equipo.', '🎙 Hablarle a Clodi: mantené apretado el micrófono (con el dedo, con el clic del mouse o con la barra espaciadora) mientras hablás, y soltalo para mandar la pregunta. Ya no se corta solo a mitad de la frase. En el iPhone el micrófono abre el teclado: se dicta con el 🎤 del teclado y se manda con retorno. Si lo que pedís se hace en otro módulo, Clodi muestra el botón «Ir a … →»; si le decís «llevame a…», te lleva sola.', '🟥 Si algo falla, arriba sale un cartel rojo que NO se va solo: leelo y cerralo con la ✕. Explica el problema en palabras simples; «Ver detalle técnico» es para pasárselo a administración o a JP si sigue pasando.'] },
    {
      icon: '📊', titulo: 'Tablas tipo Excel',
      desc: 'Todas las tablas del módulo (Listas, stock por color, vista tabla, inventario, Por llegar) funcionan igual que en Excel.',
      pasos: [
        'Títulos fijos: al bajar por una tabla larga, la fila de títulos queda siempre arriba.',
        'Renglones alternados: las filas se pintan una sí y una no para leerlas más fácil; la que está bajo el mouse se resalta.',
        'Ordenar: tocar el título de una columna ordena de menor a mayor; otra vez, de mayor a menor; una tercera vez, vuelve al orden original. Las fechas se ordenan como fechas y los importes como números.',
        'Filtrar: el embudito al lado de cada título abre un menú para buscar dentro de esa columna, elegir qué valores mostrar (como los filtros de Excel) o poner un «desde/hasta» en fechas e importes. Arriba de la tabla aparece «Mostrando X de Y» con el botón «Quitar filtros».',
        'Ocultar columnas: en el mismo menú, «Ocultar columna». Para volver a verlas: «Mostrar» en la barrita de arriba de la tabla, o «Columnas» en el menú de cualquier título. Se recuerdan en esa computadora.',
        'Agrandar o achicar columnas: arrastrar el borde derecho del título. Doble clic en ese borde (o «Anchos automáticos» en el menú) vuelve al ancho normal. Los anchos también se recuerdan en esa computadora.',
        'Los filtros y el orden duran mientras la página esté abierta; al recargarla, la tabla vuelve a mostrarse completa.',
        'En las Listas, para ordenar a mano arrastrando (⠿), la tabla tiene que estar sin filtros y como venía.',
      ],
    },
    {
      icon: '🔐', titulo: 'Entrar una sola vez',
      desc: 'La sesión se comparte entre todos los módulos del sistema.',
      pasos: [
        'En el Hub, con el ícono 👤 de arriba, ingresás con tu usuario y podés tildar "Confiar en esta computadora".',
        'Con eso tildado, entrás a todos los módulos de ese equipo sin volver a escribir la clave.',
        'En las computadoras de los locales, que usan varias personas, NO se tilda: cada módulo sigue pidiendo usuario y contraseña por separado.',
        'Si tu cuenta tiene activado el código del celular, después de la contraseña te pide los 6 números de la app de autenticación. Pasa igual en Stock, en el Lector RFID de la C72 y en su Prueba técnica.',
        'Al salir de cualquier módulo se cierra la sesión en todos. La computadora sigue marcada como de confianza hasta que lo apagues desde el Hub.',
      ],
    },
    {
      icon: '🏢', titulo: 'Las compus de la oficina',
      desc: 'La compu de Marisa (administracion@) y la de Analía (claudiaadorno@) usan cuentas de la oficina, sin usuario personal. Lo que pueden hacer lo define el perfil Oficina del Hub: hoy, acceso completo en Stock, las dos por igual.',
      pasos: [
        'Ven Redistribución, pueden agregar (＋) y editar (✏️) modelos de las Listas y marcar "No lo trabajamos" / "Volver a sugerir" para cualquier local.',
        'En Inventario ven todos los inventarios de los tres locales con todas sus hojas.',
        'Los traslados que piden quedan a nombre de la cuenta y de Oficina: la respuesta (lo están buscando, te lo guardaron, no está) llega a las dos compus de la oficina.',
        'Para recibir esos avisos, en cada compu: menú ⋮ al lado del buscador → "🔕 Activar notificaciones".',
      ],
    },
    {
      icon: '📷', titulo: 'Quién lo hizo (📷 Registra quién)',
      desc: 'Si JP marcó una función con "📷 Registra quién" en el Hub, al usarla se pide quién la está haciendo (por la cara, o tocando tu nombre en la lista); con usuario personal se anota solo.',
      pasos: [
        'En Stock pueden pedirlo: pedir, anular o cancelar un traslado y responderlo ("Lo busco", "Lo tengo", "No está"); "Ahora no" y "No lo trabajamos" / "Volver a sugerir" de Redistribución; agregar, editar, borrar u ordenar modelos de las Listas; el ⚡ stock al momento; armar, publicar o borrar el inventario y mover hojas; guardar o terminar una hoja de conteo y agregar un artículo; el control de la encargada; y guardar una pasada del lector RFID.',
        'Con la cuenta del local o de la oficina aparecen en pastillas los nombres de la gente del local: tocá el tuyo. Si venís de otro local, "Ver todos los locales".',
        'Si cerrás esa ventana, la operación no se hace (no se pierde lo que escribiste: el pedido, la hoja o lo leído siguen ahí).',
        '📷 En las compus que tienen el fichador por cámara, cuando hace falta la cámara (ver quién lo hace, autorizar o el lector de códigos) el sistema le pide al fichador que la suelte un momento y después le avisa que siga. Mientras tanto no se puede fichar en esa compu, así que conviene terminar y cerrar la ventana.',
        'Al pedir un traslado y al "Lo busco", "Lo tengo" o "No está" desde la cuenta compartida, el nombre que tocaste es el que le aparece al otro local. Si primero tocaste "Lo busco", al responder no te lo vuelve a preguntar.',
        'Lo anotado lo ve JP en Hub → Permisos → Registro: quién, cuándo, con qué cuenta y qué hizo. La foto nunca se guarda.',
      ],
    },
    {
      icon: '🔐', titulo: 'Qué puede hacer cada uno (permisos del Hub)',
      desc: 'Lo que ve y puede hacer cada persona en Stock lo decide JP en el Hub (ícono de persona → Permisos), función por función y según el perfil (vendedora, cajera, depósito, encargada, local, oficina, administrativa).',
      pasos: [
        'Si una función está apagada para tu perfil, no aparece: ni la pestaña ni el botón (por ejemplo Redistribución, el ＋ y ✏️ de Listas, el ⚡, "Armar cuatrimestre" o "Publicar").',
        'Si está en "pide permiso", el botón aparece pero al tocarlo se abre "Pedir autorización": alguien que tenga esa función habilitada (la encargada o administración) pone SU usuario personal y su clave (y el código del celular si lo tiene activado), y la operación se graba a su nombre. Las cuentas de los locales y de la oficina no autorizan. No queda abierta en ese equipo.',
        'Para mirar un apartado que está en "pide permiso" (por ejemplo Listas o Buscar), alcanza con que autoricen una vez: queda abierto hasta recargar la página.',
        'Todo va por local: cada uno pide, responde, anula o cancela los traslados, decide la redistribución y "No lo trabajamos", ordena la lista y arma, cuenta o controla el inventario de SUS locales (los que tiene cargados en el Hub). Para hacerlo por otro local hace falta "Pedir o decidir en nombre de otro local" (hoy lo tienen la oficina y administración): con eso también se ven las sugerencias y los "no lo trabajamos" de todos los locales.',
        'Si al tocar algo dice "Tu perfil no tiene habilitado…", pedíselo a administración: se cambia en Hub → Permisos.',
        'La base de datos controla lo mismo: aunque alguien arme el pedido a mano, sin el permiso no se graba.',
        '👁 Si arriba dice «Viendo como … · solo lectura», es JP mirando Stock con los permisos de esa persona (desde el Hub): se ve lo mismo que ve ella, pero no se graba nada. Al tocar un botón avisa si esa persona puede hacerlo o si no lo tiene; si a ella le pide permiso, se abre la misma ventana «Pedir autorización» que le aparece, pero no se autoriza nada. «Salir» vuelve al Hub.',
      ],
    },
    {
      icon: '🔎', titulo: 'Buscar artículos',
      desc: 'Stock, precio y foto de cualquier artículo en los 3 locales.',
      pasos: [
        'Escribí parte de la descripción o el SKU. Con "🏭 Buscar por proveedor" (menú ⋮) buscás por marca.',
        'Al apretar Enter (o la lupa) el resultado queda en pantalla y la casilla se vacía sola, así escribís el código siguiente sin borrar nada; lo último que buscaste queda en gris adentro de la casilla. Si no encontró nada, el texto queda para que lo corrijas.',
        'Cada resultado muestra el stock por local y el precio vigente (el precio oficial es el de Oficina).',
        'En la casilla de cada local: verde con un número = hay stock; un 0 = ese local lo tuvo y hoy no tiene; una raya «—» en gris = ese local nunca tuvo cargado ese artículo. La raya no quiere decir discontinuado.',
        'Tocá un artículo para ver los colores y variantes disponibles.',
        'Tus búsquedas recientes quedan guardadas abajo del buscador para repetirlas con un toque.',
        'El rayito ⚡ verifica el stock en vivo contra el servidor del local (por si el número parece viejo).',
      ],
    },
    {
      icon: '📷', titulo: 'Escáner de códigos',
      desc: 'Escaneá con la cámara el QR o el código de barras de la etiqueta del producto y va directo a la ficha.',
      pasos: [
        'Tocá el ícono del QR, a la derecha del buscador (al lado de la lupa).',
        'Apuntá al QR de la etiqueta nueva, o al código de barras de las etiquetas viejas: lee los dos, en Android y en iPhone.',
        'La cámara se cierra sola si salís de la pantalla o si pasan 2 minutos sin leer ningún código: en las compus con fichador por cámara, mientras el lector está abierto no se puede fichar. Para seguir, tocá de nuevo el ícono.',
        'Si el producto no tiene foto, podés tocar "📷 Pedir foto" y le llega el aviso a Oficina (salvo discontinuados).',
      ],
    },
    {
      icon: '🔒', titulo: 'Mercadería comprometida',
      desc: 'Lo comprometido está físicamente en el local pero no está disponible para vender: lo señado por un cliente y lo guardado para otro local o para un cliente. El stock que muestra Stock sigue siendo el físico; lo comprometido se ve aparte.',
      pasos: [
        'En cada artículo, debajo del stock del local: «🔒 1 comprometido» y cuántos quedan disponibles. Si no aparece, ese local no tiene nada comprometido de ese artículo.',
        'Tocando «🔒 … comprometido» se ve el motivo (seña de quién, guardado para qué local o cliente), quién lo cargó y desde cuándo.',
        'En la vista tabla, el «·1» al lado del stock de un local es lo comprometido, y la columna «Disponible» es el stock de los tres locales menos lo comprometido.',
        'En el menú ⋮, «🔒 Comprometido» muestra todo lo comprometido en los tres locales. Tocando una fila se busca ese artículo.',
        'De los locales que tu usuario no puede ver en el POS aparece la cantidad, sin el motivo: preguntale a ese local.',
        'Desde Stock solo se mira. Para guardar mercadería: en el POS, Vender → buscar el artículo → «Guardar». Para liberarla: en el POS, Pedidos → «Comprometido».',
        '🧪 prueba: mientras el POS está en prueba, esas señas no son reales.',
      ],
    },
    {
      icon: '🏭', titulo: 'Lo que dice la web del mayorista',
      desc: 'En cada artículo de Familia García Regueira (el mayorista) aparece lo que dice su web, www.claudiaadorno.com, que muestra el stock de su depósito.',
      pasos: [
        '🟢 Hay en el mayorista: el mayorista lo tiene en su depósito; si nosotros no tenemos, se le puede pedir.',
        '🔜 Próximamente: el mayorista lo va a volver a traer, todavía sin fecha (al cliente: vuelve a ingresar, probablemente en unos meses).',
        '🚢 Llega aprox. el 15/12: el mayorista ya tiene la fecha estimada de arribo del embarque; con esa fecha se le da una fecha estimada al cliente.',
        '⛔ No está en la web del mayorista: el mayorista lo dejó de trabajar, probablemente está discontinuado.',
        'Tocando la pastilla se abre la ficha del producto en la web. La web se revisa sola dos veces por día (8 y 14 h); si hace más de 3 días que no se pudo revisar, la pastilla no aparece.',
        'En el menú ⋮, «🔜 Por llegar del mayorista» muestra todo lo que el mayorista tiene como Próximamente o con fecha de arribo, con nuestro stock en cada local. Tocando una fila se busca ese artículo.',
        'En la vista tabla, la columna «Mayorista» dice lo mismo en corto.',
      ],
    },
    {
      icon: '📝', titulo: 'Pedir una corrección a Oficina',
      desc: 'Si algo de un artículo está mal (la descripción, el precio, el proveedor, la foto, el código de barras…), se le pide a Oficina que lo corrija. Los artículos y los precios los cambia solo Oficina.',
      pasos: [
        'En la tarjeta del artículo, tocá 📝 (al lado del botón de WhatsApp).',
        'Elegí qué hay que corregir y contá qué está mal y cómo tendría que ser (por ejemplo: «dice portavela y es un candelabro» o «en la etiqueta está a $ 5.000»). Con la cuenta compartida del local, poné también tu nombre.',
        'Tocá «Enviar a Oficina»: a Oficina le llega el aviso. Si ese mismo pedido ya estaba hecho y sin resolver, lo muestra y no se repite.',
        'Cuando Oficina lo resuelve (✅ hecho, o «no se cambia» con el motivo), te llega el aviso con la respuesta; si lo pediste con la cuenta del local, el aviso llega a las compus del local y a la encargada.',
        'En el menú ⋮, «📝 Pedidos de corrección» muestra los pedidos de tu local: cuándo, qué se pidió, si está pendiente o hecho y qué contestó Oficina. Tocando una fila se busca ese artículo.',
        'El precio que se cambia a mano en la factura del POS (con autorización) es solo para esa venta: no cambia el precio del artículo. Para cambiarlo de verdad, pedíselo a Oficina con 📝.',
      ],
    },
    {
      icon: '💲', titulo: 'Cambios de precio',
      desc: 'Cuando Oficina cambia precios de venta, arriba de todo aparece el aviso y la lista de los artículos que cambian, para cambiar las etiquetas a tiempo. También llega una notificación.',
      pasos: [
        'Oficina puede cargar un precio nuevo que empieza a regir más adelante (un día y una hora): hasta esa hora se cobra el precio de hoy, y a esa hora cambia solo en el POS.',
        'Te llega una notificación cuando se carga («Precios nuevos desde el lun 1/12 a las 9:00») y otra cuando empieza a regir. Tocándola se abre Stock con la lista.',
        'Arriba de la pantalla, el aviso amarillo dice cuándo cambian y cuántos artículos; en verde, los que ya rigen (de los últimos dos días). «Ver la lista» los muestra; ✕ esconde ese aviso en esa compu.',
        'En la lista: código, descripción, precio de hoy, precio nuevo, la diferencia y el stock de tu local. «solo lo que hay en…» deja solo los que tienen stock en tu local (los que necesitan etiqueta nueva).',
        'Si Oficina cancela un cambio que todavía no regía, llega un aviso: si ya habías cambiado etiquetas, volvé a las de antes.',
      ],
    },
    {
      icon: '📤', titulo: 'Compartir por WhatsApp',
      desc: 'Mandale la ficha del producto (foto + precio + stock) a una clienta.',
      pasos: [
        'Desde la ficha del artículo, tocá "📤 Compartir".',
        'Se arma el mensaje con la foto y los datos — elegís el contacto y listo.',
      ],
    },
    {
      icon: '📋', titulo: 'Listas de productos',
      desc: 'Toallas (Espalma), Ropa de cama, Alfombras de baño, Alfombras y Pantallas: cada modelo con sus medidas, precio y los colores en stock.',
      pasos: [
        'Apartado Listas (el ícono de la lista, en la barra de arriba).',
        'Arriba están las pastillas de cada lista (🧴 Toallas, 🛏 Ropa de cama, 🚿 Alf. baño, 🧶 Alfombras, 💡 Pantallas): tocá la que necesitás; la que estás viendo queda marcada.',
        'Muestra el precio actual y los colores disponibles directo de la base. Tocá una fila para ver el stock de cada color por local.',
        'Qué artículo va en cada fila se decide en Productos (en el alta o en la ficha, «📊 Tabla de Stock»): cuando entra un modelo o un color nuevo, Oficina lo pone en su fila y aparece solo en los tres locales.',
        'Con 🖼 Fotos (arriba de la tabla) se ve la foto de cada fila, y en la ventana de stock por color la de cada color (tocándola se abre grande). Se vuelve a tocar para ocultarlas; el celular o la compu se acuerda de cómo lo dejaste.',
        'Al arrastrar una fila del ⠿, la fila se levanta y sigue al dedo o al mouse; cerca del borde la pantalla se mueve sola.',
        'Cada local tiene su propia tabla: el orden (⠿ arrastrar), el número de exhibición (en Pantallas) y qué filas se muestran. Tocá 🔢 Acomodar: cambiás el número en la casilla y con 👁 / 🙈 mostrás u ocultás una fila que no tienen exhibida. Tocá ✔ Listo al terminar. Solo cambia la tabla de tu local.',
        'Las filas sin ningún color con stock no se muestran.',
      ],
    },
    {
      icon: '🚚', titulo: 'Pedir traslado',
      desc: 'Cuando una clienta quiere algo que no tenés pero otro local sí, pedís el traslado desde acá.',
      pasos: [
        'Desde la ficha del artículo, tocá "Pedir traslado" y elegí el local que tiene stock y la cantidad.',
        'Al local le llega una notificación; la respuesta pasa por: pendiente → revisando → apartado o sin stock.',
        'Cuando respondan, te llega el aviso a vos con el resultado. Si lo pediste desde una compu con la cuenta del local o de la oficina (sin usuario personal), el aviso llega a las compus de ese local.',
        'Antes de pedir, mirá el apartado Traslados (el camioncito de arriba) — capaz otra compañera ya lo pidió.',
        'Si te arrepentís, lo anulás desde Traslados con el 🗑 (solo los pedidos de tu local). Pedir traslados depende de tu perfil en el Hub: si no lo tenés, el stock de los otros locales se ve pero no se puede tocar para pedir.',
        '↩ Si el otro local YA lo apartó y el cliente después no lo quiso, no alcanza con anular: hay mercadería separada en otro local. Tocás "↩ Cancelar" en Traslados, ponés el motivo, y al otro local le llega el aviso para que la vuelva a la venta. El pedido queda como "Piden cancelar" hasta que ellos toquen "✔ Liberado" — recién ahí te llega la confirmación y queda como Cancelado.',
      ],
    },
    {
      icon: '🚚', titulo: 'Traslados (historial de solicitudes)',
      desc: 'Todas las solicitudes de traslado de los últimos 30 días, de todos los locales.',
      pasos: [
        'Apartado Traslados (el camioncito, en la barra de arriba) → ves cada solicitud con su estado y quién la hizo.',
        'Podés buscar por artículo o local.',
        'Si una solicitud está pendiente y es para tu local, tocála para responderla desde ahí.',
        'Cada local solo puede responder o modificar los pedidos donde está: el local que tiene la mercadería o el que la pidió. Los pedidos entre otros dos locales se ven, pero no se pueden tocar. Quien tiene "Pedir o decidir en nombre de otro local" en el Hub (la oficina y administración) puede con todos.',
        '🗑 Anular: en los pedidos que hizo TU local aparece el tacho. Anula el pedido y le avisa al otro local — importante si ya lo estaban buscando. No se borra: queda como 🚫 Anulado, con quién lo anuló y por qué.',
        'Los pedidos del otro local no tienen tacho: cada local anula los propios.',
        '↩ "Piden cancelar": si vos habías apartado la mercadería y el otro local pide cancelar, te llega el aviso con el motivo. Volvés el artículo a la venta y tocás "✔ Liberado": eso confirma la cancelación y le avisa a quien lo había pedido. Hasta que no confirmes, el pedido sigue vivo — así nadie se queda con mercadería apartada de más ni la vende dos veces.',
      ],
    },
    {
      icon: '🧺', titulo: 'Reponer (lo que se va vendiendo en el salón)',
      desc: 'El depósito ve lo que se factura en el salón y tilda lo que ya repuso.',
      pasos: [
        'Entrá a «Reponer». Aparece lo que se vendió en tu local y todavía nadie repuso, con la foto, el SKU, la descripción, cuántas unidades se vendieron y a qué hora fue la última venta. Lo más nuevo queda arriba.',
        'Si un artículo se vendió varias veces, sale una sola fila con el total (por ejemplo «× 3 · en 2 ventas»).',
        'Debajo dice cuántas quedan en el local según el stock, para saber si hay para traer del depósito.',
        'Cuando lo repusiste, tocá el tilde redondo: la fila pasa a «Ya repuestos hoy», con tu nombre y la hora. Si después se vende otro, vuelve a aparecer en «Falta reponer».',
        'Si tildaste uno por error, entrá a «Ya repuestos hoy» y tocá «Deshacer».',
        'La lista se actualiza sola cada 15 segundos, y la ven igual todos los equipos del local: lo que tilda una ya no le aparece a la otra.',
        'Toma las facturas y tickets hechos con el sistema nuevo de caja (POS). No aparecen las señas, las gift cards, las notas de crédito ni los remitos. Lo que queda sin tildar se muestra hasta 3 días.',
        'Reponer no cambia el stock: es solo una lista de tareas.',
      ],
    },
    {
      icon: '📋', titulo: 'Hoja de trabajo (controlar lo que llega de Familia)',
      desc: 'Junta varios remitos de Familia García Regueira en una sola hoja ordenada, para imprimirla e ir tildando lo que llegó.',
      pasos: [
        'Entrá a «Hoja de trabajo». Ves los remitos de Familia de tu local de los últimos 15 días, agrupados por día, con la hora, los artículos y las unidades. Cada local ve solo los suyos; Oficina elige entre Alcorta y Unicenter.',
        'Marcá los remitos que llegaron juntos (o tocá «Marcar los del día») y tocá «Armar hoja».',
        'La hoja queda guardada y la ve todo el local en «Hojas guardadas», arriba de los remitos, con quién la armó y cuándo: se puede abrir e imprimir de nuevo las veces que haga falta. Los remitos que ya están en una hoja muestran «En hoja». Si elegís los mismos remitos otra vez, se abre la que ya estaba.',
        'La hoja no se borra sola: queda hasta que la encargada (u Oficina) la borra con el tacho. Las vendedoras no ven el tacho.',
        'La hoja sale ordenada por SKU, primero los que empiezan con número y después de la A a la Z, con renglones de dos colores. Cuando cambia la letra hay un espacio en blanco y el título de la letra que empieza. Si un SKU está en más de un remito, la cantidad ya viene sumada.',
        'La D negra a la izquierda quiere decir que ese artículo lleva desglose: abajo están las piezas que salen, con su cantidad y su casillero.',
        'Tocá «Imprimir»: sale en A4, en dos columnas. Al pie hay lugar para quién controló y la fecha. Si los colores no salen, activá «Gráficos de fondo» en la ventana de impresión.',
        'Si un remito no aparece, tocá «Actualizar». Armar o imprimir la hoja no cambia el stock ni marca el remito como recibido.',
      ],
    },
    {
      icon: '📱', titulo: 'Contar la hoja de trabajo con el celular',
      desc: 'Varias personas pueden contar la misma hoja a la vez, cada una con su celular. Lo que carga una se descuenta en las demás a los pocos segundos.',
      pasos: [
        'Conectate al Wi-Fi del local, entrá a Stock → «Hoja de trabajo» y en «Hojas guardadas» tocá «Contar».',
        'Hay tres formas de cargar: tocar la fila del artículo, escribir el SKU arriba y tocar Enter, o tocar «Escanear» y apuntar a la etiqueta. Siempre te pregunta cuántas contaste.',
        'Si la mercadería viene en tandas, cargá cada tanda por separado: se van sumando. Por ejemplo, de 24 copas cargás 12 ahora y las otras 12 cuando aparezcan.',
        'Arriba ves cuántas van contadas y cuántas faltan. Los botones muestran «Faltan», «Completos», «De más» y «Todos». En la lista, amarillo es contado en parte, verde completo y naranja de más.',
        'Escaneando, «Guardar y escanear otro» vuelve a abrir la cámara enseguida: queda prendida mientras ponés la cantidad, así no hay que esperarla. Para que lea rápido, acercá la etiqueta hasta que el QR se vea nítido y con luz.',
        'Si algo llegó y no está en la hoja, se puede cargar igual: queda anotado en «De más».',
        'Si te equivocaste, tocá la fila y «Anular» en la carga. Cada una anula lo suyo; la encargada y Oficina, lo de todas.',
        'Si se corta el Wi-Fi y no puede guardar, te avisa: tocá Guardar de nuevo cuando vuelva, que no se carga dos veces.',
        'Con la lectora RFID (la pistola C72: abrí la app «Lector Adorno» y tocá «Controlar un remito») en lugar de «Escanear» aparece «Leer RFID». Tocalo, pasá la lectora por la mercadería (con el gatillo o con el botón) y tocá «Ver lo que leí»: muestra artículo por artículo cuántas etiquetas nuevas leyó y se cargan las tildadas. Cada etiqueta se cuenta una sola vez por hoja: podés pasar la lectora dos veces, o usar dos lectoras, que no se duplica.',
        'En el resumen del RFID vienen destildados los artículos que ya se contaron a mano o con la cámara (tildalos solo si las etiquetas son otras) y los que no son de esta hoja, porque la lectora también agarra mercadería que ya estaba en el local. Las etiquetas que ya se contaron en otra hoja del mismo local en los últimos 30 días se muestran aparte y no se cargan. Si avisa «leídas a medias», tocá «Seguir leyendo» y pasá de nuevo. Lo que no tiene etiqueta se carga escribiendo el SKU o desde un celular. Si anulás una carga hecha con RFID, esas etiquetas se pueden volver a leer.',
        'Cada carga guarda quién la hizo, a qué hora, de qué forma y desde qué equipo (el celular o la computadora). Se ve tocando la fila del artículo, o todo junto en «Historial», arriba, que además suma lo cargado por cada equipo. Si el equipo tiene nombre en el Hub (Permisos → Computadoras) sale con ese nombre; si no, sale como «iPhone», «Celular Android» o «Computadora» con un código de tres letras propio de ese equipo.',
        'Contar no cambia el stock: es el control de lo que llegó contra el remito.',
      ],
    },
    {
      icon: '⋮', titulo: 'Menú de opciones',
      desc: 'El botón ⋮ al lado del buscador agrupa los ajustes.',
      pasos: [
        '🔔 Notificaciones: activalas para enterarte de traslados y avisos. En iPhone requiere la app instalada en pantalla de inicio. Si el teléfono las apaga solo (maña de iOS), la app las reactiva automáticamente al abrirla.',
        '🎯 Solo resultado exacto / 🚫 Ocultar sin stock / 📋 Vista tabla: filtros de búsqueda a gusto. La vista tabla y las Listas ocupan todo el ancho de la pantalla; en la computadora, las tarjetas de los artículos se acomodan en varias columnas.',
        '🔜 Por llegar del mayorista: lo que la web del mayorista marca como Próximamente o con fecha estimada de arribo.',
        '🔒 Comprometido: lo señado y lo guardado en los tres locales, que está pero no está disponible.',
        '📝 Pedidos de corrección: lo que tu local le pidió corregir a Oficina y lo que contestó.',
        '⬇ Instalar la app: para tenerla como aplicación en el celu.',
      ],
    },
  ];

  if (gerente) {
    base.splice(Math.max(0, base.findIndex(s => s.titulo === 'Pedir traslado')), 0, {   // antes de Pedir traslado (14-nov: se busca por título)
      icon: '🔄', titulo: 'Redistribución',
      desc: 'Todos los lunes el sistema sugiere traslados entre sucursales: artículos que un local tiene de sobra y a otro le faltan. La ven los perfiles que la tienen habilitada en el Hub (encargadas, cuentas de los locales y la oficina).',
      pasos: [
        'Los lunes a la mañana te llega una notificación con las sugerencias nuevas.',
        'En el apartado Redistribución (las dos flechas, en la barra de arriba) ves cada sugerencia: qué artículo, cuánto sobra en el origen y cuánto falta en destino.',
        '"Pedir traslado" arma la solicitud (podés cambiar la cantidad antes de enviar).',
        '"🚫 No trabajamos este producto": tu local no trabaja ese artículo → no se te vuelve a sugerir en los próximos listados.',
        '"Ahora no": la saca solo por esta semana; el lunes que viene puede volver a aparecer.',
        'Abajo de todo, en "🚫 Productos que no trabajamos", está la lista; si empiezan a trabajar uno, "↩ Volver a sugerir".',
        'Son sugerencias: el sistema nunca mueve stock solo, siempre decidís vos.',
      ],
    });
  }
  return base;
}

function abrirManual() {
  if (document.getElementById('manual-overlay')) return;
  const items = _manualSecciones();
  const ov = document.createElement('div');
  ov.id = 'manual-overlay';
  ov.innerHTML = `
    <div class="m-box">
      <div class="m-head">
        <span style="font-size:22px;">📖</span>
        <div style="flex:1;">
          <div style="font-weight:700;font-size:16px;">Manual · Stock</div>
          <div style="font-size:12px;opacity:.85;">Guía rápida de cada herramienta del módulo</div>
        </div>
        <button class="m-close" onclick="cerrarManual()">✕</button>
      </div>
      ${items.map((s, i) => `
        <div class="m-sec">
          <div class="m-tit">${s.icon} ${i + 1}. ${_mEsc(s.titulo)}</div>
          <div class="m-desc">${_mEsc(s.desc)}</div>
          <ul class="m-pasos">${s.pasos.map(p => `<li>${_mEsc(p)}</li>`).join('')}</ul>
        </div>`).join('')}
      <div class="m-foot">💡 Este manual se actualiza junto con el sistema. ¿Falta algo o no funciona? Avisale a JP.</div>
    </div>`;
  document.body.appendChild(ov);
  _manualLupa(ov);
  document.body.style.overflow = 'hidden';
}

function cerrarManual() {
  const ov = document.getElementById('manual-overlay');
  if (ov) ov.remove();
  document.body.style.overflow = '';
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarManual(); });

(function _manualInit() {
  const css = document.createElement('style');
  css.textContent = `
    #manual-overlay{position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding:20px 12px;overflow-y:auto;-webkit-overflow-scrolling:touch;}
    #manual-overlay .m-box{background:#f8fafc;border-radius:14px;max-width:760px;width:100%;padding-bottom:6px;box-shadow:0 20px 60px rgba(0,0,0,.3);}
    #manual-overlay .m-head{position:sticky;top:0;background:#1d4ed8;color:#fff;padding:14px 18px;border-radius:14px 14px 0 0;display:flex;align-items:center;gap:10px;z-index:1;}
    #manual-overlay .m-close{background:rgba(255,255,255,.18);border:none;color:#fff;font-size:16px;border-radius:8px;padding:6px 11px;cursor:pointer;}
    #manual-overlay .m-sec{background:#fff;border:1px solid #e2e8f0;border-left:4px solid #1d4ed8;border-radius:10px;margin:14px 14px 0;padding:14px 18px;}
    #manual-overlay .m-tit{font-weight:700;font-size:15px;margin-bottom:4px;color:#1e3a8a;}
    #manual-overlay .m-desc{font-size:13px;color:#475569;margin-bottom:8px;}
    #manual-overlay .m-pasos{margin:0 0 2px 18px;padding:0;font-size:13px;line-height:1.65;color:#334155;}
    #manual-overlay .m-pasos li{margin-bottom:4px;}
    #manual-overlay .m-foot{margin:16px 14px 12px;background:#fef3c7;border-left:4px solid #d97706;border-radius:8px;padding:11px 14px;font-size:12.5px;color:#92400e;}`;
  document.head.appendChild(css);

  const kebab = document.getElementById('kebab-menu');
  if (kebab) {
    const b = document.createElement('button');
    b.textContent = '📖 Manual';
    b.onclick = () => { kebab.classList.remove('open'); abrirManual(); };
    kebab.appendChild(b);
  }
})();

// ── 🔍 Lupa del manual (29-sep, pedido Contreras): busca por palabra, sin tildes ni mayúsculas.
//    Deja solo las secciones que la contienen, dentro de ellas los pasos que la contienen,
//    y resalta la palabra. Mismo bloque en todos los módulos (el de RRHH usa _mLupaFiltrar).
function _mLupaNorm(s){ return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
function _mLupaMarcar(el, q){
  const nodos = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) nodos.push(w.currentNode);
  nodos.forEach(n => {
    const t = n.nodeValue; let norm = '', mapa = [];
    for (let i = 0; i < t.length; i++){ const c = _mLupaNorm(t[i]); for (let k = 0; k < c.length; k++){ norm += c[k]; mapa.push(i); } }
    let desde = 0, pos, frag = null, ult = 0;
    while (q && (pos = norm.indexOf(q, desde)) >= 0){
      frag = frag || document.createDocumentFragment();
      const a = mapa[pos], b = mapa[pos + q.length - 1] + 1;
      if (a > ult) frag.appendChild(document.createTextNode(t.slice(ult, a)));
      const m = document.createElement('mark'); m.textContent = t.slice(a, b);
      m.style.cssText = 'background:#fde047;color:inherit;padding:0 1px;border-radius:3px'; frag.appendChild(m);
      ult = b; desde = pos + q.length;
    }
    if (frag){ if (ult < t.length) frag.appendChild(document.createTextNode(t.slice(ult))); n.parentNode.replaceChild(frag, n); }
  });
}
function _mLupaFiltrar(cont, selSec, texto, info){
  if (!cont) return;
  const q = _mLupaNorm(String(texto || '').trim());
  let vistas = 0;
  cont.querySelectorAll(selSec).forEach(sec => {
    if (sec.dataset.mOrig == null) sec.dataset.mOrig = sec.innerHTML; else sec.innerHTML = sec.dataset.mOrig;
    if (!q){ sec.style.display = ''; return; }
    const lis = [...sec.querySelectorAll('li')];
    const enLis = lis.filter(li => _mLupaNorm(li.textContent).includes(q));
    const hay = _mLupaNorm(sec.textContent).includes(q);
    sec.style.display = hay ? '' : 'none';
    if (!hay) return;
    vistas++;
    if (enLis.length) lis.forEach(li => { if (!enLis.includes(li)) li.style.display = 'none'; });
    _mLupaMarcar(sec, q);
  });
  if (info) info.textContent = !q ? '' : vistas ? `${vistas} ${vistas === 1 ? 'sección' : 'secciones'} con «${String(texto).trim()}»` : `No encontré «${String(texto).trim()}» en el manual.`;
  const primera = q && cont.querySelector('mark');
  if (primera) primera.scrollIntoView({block: 'center', behavior: 'smooth'});
}
function _manualLupa(ov){
  const head = ov && ov.querySelector('.m-head'); if (!head) return;
  head.style.flexWrap = 'wrap';
  const box = document.createElement('div');
  box.style.cssText = 'flex-basis:100%;display:flex;gap:8px;align-items:center;margin-top:8px';
  box.innerHTML = '<input type="search" placeholder="🔍 Buscar en el manual (por ej.: equivalencias, remito, echeq)…" '
    + 'style="flex:1;min-width:0;padding:8px 11px;border-radius:9px;border:none;font-size:14px;color:#0f172a;font-family:inherit">'
    + '<span class="m-lupa-info" style="font-size:12px;opacity:.9;white-space:nowrap"></span>';
  head.appendChild(box);
  const inp = box.querySelector('input'), info = box.querySelector('.m-lupa-info');
  let t = null;
  inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => _mLupaFiltrar(ov, '.m-sec', inp.value, info), 250); });
  inp.addEventListener('keydown', e => { if (e.key === 'Escape' && inp.value){ e.stopPropagation(); inp.value = ''; _mLupaFiltrar(ov, '.m-sec', '', info); } });
  setTimeout(() => inp.focus(), 50);
}

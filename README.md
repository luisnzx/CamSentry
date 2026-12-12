# CamSentry

CamSentry sirve para vigilar una habitación desde Windows sin enviar el vídeo a la nube. Puedes usar una cámara conectada o un archivo de vídeo. Las capturas, los clips y los ajustes se guardan en el propio equipo.

La aplicación detecta personas, vehículos y mascotas con un modelo que se ejecuta en el equipo. Permite marcar zonas que quieres vigilar o ignorar, filtrar avisos por tipo de objeto y exigir movimiento sostenido antes de guardar un evento. También puedes configurar avisos por Telegram o Discord.

Puedes conectar cámaras IP que publiquen vídeo MJPEG por HTTP o HTTPS. Las direcciones y sus credenciales se usan solo durante la conexión y no se guardan en la configuración. Las cámaras que solo ofrecen RTSP todavía no son compatibles.

El acceso móvil funciona dentro de la red local mediante HTTPS, un código PIN y una sesión temporal. El certificado es local, por lo que algunos navegadores móviles mostrarán un aviso la primera vez.

El detector usa YOLOS Tiny de Xenova bajo Apache 2.0. Sus pesos están incluidos para trabajar sin conexión y las capturas no se envían a ningún servicio externo.

## Descargar

La versión actual para Windows está disponible en GitHub en esta dirección: https://github.com/luisnzx/CamSentry/releases/latest. Descarga el ejecutable y ábrelo con doble clic. No hace falta instalar Node.js.

## Probar la detección

El simulador reproduce un vídeo local de una persona caminando por una sala. Al armar la vigilancia, ese vídeo pasa por el mismo detector que una cámara o un archivo elegido por ti. No necesita conexión a internet. Los eventos guardan hasta cinco segundos previos y cuatro segundos posteriores al movimiento.

## Derechos de uso

El repositorio es público para que puedas revisar el proyecto. Eso no significa que el código tenga una licencia libre. Puedes ejecutar una versión sin modificar para evaluación personal y sin fines comerciales. No está permitido copiar, modificar, redistribuir, vender ni incorporar el código o el diseño a otro producto sin autorización escrita. La licencia completa está en el archivo LICENSE.

## Créditos

El vídeo de prueba es de Cup of Couple y está publicado en Pexels. Consulta sus condiciones de uso aquí: https://www.pexels.com/license/.

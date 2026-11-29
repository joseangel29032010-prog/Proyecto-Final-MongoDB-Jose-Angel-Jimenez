# Contgit statusact Book API – Proyecto Final

Este es mi proyecto final del curso de Desarrollo Backend con Node.js. Consiste en una API para gestionar una agenda de contactos, donde los usuarios pueden registrarse, iniciar sesión y administrar sus propios contactos.

Cada contacto puede tener información como nombre, teléfono, correo, categoría, dirección y si está marcado como favorito. También se pueden crear, consultar, editar y eliminar contactos. Además, el sistema cuenta con diferentes roles de usuario, que permiten controlar qué acciones puede realizar cada uno.

Para este proyecto trabajé con MongoDB como base de datos. La información está organizada en dos colecciones principales: `users`, donde se guardan los usuarios registrados, y `contacts`, donde se almacenan los contactos. Las direcciones se guardan dentro de cada contacto como documentos embebidos, mientras que los contactos se relacionan con sus respectivos usuarios mediante referencias.

También se trabajó con consultas de agregación para obtener información de los contactos, como la cantidad que hay por categoría, cuántos son favoritos y cómo se distribuyen según su provincia. Se agregaron índices para facilitar algunas búsquedas y mejorar el rendimiento de las consultas.

## Cómo ejecutar el proyecto

Primero, clona el repositorio y entra en la carpeta del proyecto:

git clone https://github.com/joseangel29032010-prog/Proyecto-Final-MongoDB-Jose-Angel-Jimenez.git
cd Proyecto-Final-MongoDB-Jose-Angel-Jimenez


Después instala las dependencias:

npm install

Crea un archivo `.env` en la carpeta principal con la conexión a MongoDB y las variables necesarias para la autenticación y el administrador inicial.

Por último, inicia el servidor:

npm run dev


El servidor se ejecutará en `http://localhost:3000`.

Para ejecutar las pruebas del proyecto:

npm test -- --runInBand
 

**José Ángel Jiménez**

Proyecto Final – Desarrollo Backend con Node.js

Talendig | 2026
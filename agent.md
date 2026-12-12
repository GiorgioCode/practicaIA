# especificaciones para juego de memoria estilo memotest

## descripcion

1. el juego es un juego que consiste en levantar tarjetas o fichas cuadradas que continen dibujos
2. se van levantando de dos en dos por turnos. Se puede jugar solo o entre dos personas
3. gana el que mas pares elimina
4. cuando se levantan dos fichas con el mismo dibujo, las fichas se eliminan
5. los dibujos de las fichas, pueden generarse como svg o descargarse de manera aleatoria de algun placeholder de imagenes
6. el juego debe mostrar un contador de tiempo con cuenta regresiva con un maximo de 5 minutos
7. la cuadricula de las tarjetas, no debe exeder el limite de pantalla, es decir, no debe haber scroll en x ni en y
8. la cantidad de tarjetas, debe ser igual al doble de imagenes existentes para que puedan eliminarse todas como pares encontrados.
9. el estilo grafico de la aplicacion debe ser estilo antiguo

## tecnologias y stack

empaquetado con vitejs
estilado con css y maquetado con html y codigo vanilla js

## despliegue

la aplicacion va a ser desplegada en vercel, por lo cual no omitir el archivo de configuracion vercel.json con sus respectivas configuraciones.

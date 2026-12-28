# Messerschmitt Bf 109 A «Anton» · 6-15

[Abrir el visor web](https://sejas.github.io/3d-objects/bf109-anton/?lang=es) · [Volver a la colección](https://sejas.github.io/3d-objects/?lang=es)

Para usarlo sin conexión, descarga [Bf109-A.html](https://sejas.github.io/3d-objects/bf109-anton/Bf109-A.html) y ábrelo con doble clic. El visor incluye Three.js y funciona sin conexión en navegadores con WebGL 2.

![Vista de tres cuartos](preview.png)

## Inspección

Arrastra para orbitar y usa la rueda o dos dedos para acercarte. Haz doble clic sobre una pieza para centrarla. Vuelve al encuadre general con **Esc** o **¾**.

- **Motor**, **Cabina**, **Ala**, **Tren** y **Remaches** acercan la cámara a piezas concretas.
- **Lateral**, **Frontal** y **Planta** muestran el conjunto en perspectiva.
- **Hélice** o la barra espaciadora ponen en marcha la hélice. **Girar** activa la órbita automática. **En vuelo** nivela el avión y oculta el tren principal. La rueda de cola sigue visible.

![Detalle del capó con cabezas ranuradas](remaches.png)

## Referencias y alcance

La reconstrucción representa al 6-15 de J/88 en España en 1937, antes de su repintado republicano. La identificación como serie A sigue la interpretación de las fuentes indicadas. Algunas leyendas de fotografías lo llaman B-1.

| Referencia | Uso |
| --- | --- |
| [Bujaraloz, vista lateral](https://www.asisbiz.com/il2/Bf-109D/Condor/pages/Messerschmitt-Bf-109A-2.J88-Condor-Legion-6x15-Otto-Polenz-Bujaraloz-Spain-1937-01.html) | Código 6-15 agrupado detrás del disco, aspa corta, cabina y cola sin mástil visible. |
| [Bujaraloz, vista delantera](https://www.asisbiz.com/il2/Bf-109D/Condor/pages/Messerschmitt-Bf-109A-2.J88-Condor-Legion-6x15-Otto-Polenz-Bujaraloz-Spain-1937-02.html) | Capó oscuro sobre los escapes, radiador, ruedas y hélice. |
| [Bujaraloz, vista superior desde la cola](https://www.asisbiz.com/il2/Bf-109D/Condor/pages/Messerschmitt-Bf-109A-2.J88-Condor-Legion-6x15-Otto-Polenz-Bujaraloz-Spain-1937-03.html) | Discos y aspas grandes cerca de las puntas, flaps, alerones y estabilizador. |
| [Perfil ilustrado del 6-15](https://www.asisbiz.com/il2/Bf-109D/Condor/pages/Messerschmitt-Bf-109A-2.J88-Condor-Legion-6x15-Otto-Polenz-Bujaraloz-Spain-1937-0C.html) | Proporciones aproximadas del fuselaje y de la cabina. Es una interpretación gráfica. |
| [The Bf 109 in Spain, pp. 4–5](https://warbirdphotographs.com/Warbirds/New%20T60/Me109%20in%20Spain.pdf#page=4) | Hélice bipala, radiador de aceite bajo el ala de babor y slats largos de la serie A. |
| [Vistas del B y del C, p. 7](https://www.aviatorsdatabase.com/wp-content/uploads/2013/07/Messerschmitt-Bf-109.pdf#page=7) y [perfil detallado del B-1](https://commons.wikimedia.org/wiki/File:Messerschmitt_Bf_109_B-1.jpg) | Orientación sobre estructura compartida, líneas de paneles y filas de remaches. Son variantes próximas. |

Las fotos no permiten medir cada fijación. No se ha localizado un plano de fabricación con las posiciones individuales del 6-15. Los **9440 remaches y 426 tornillos** son instancias generadas por el sistema de detalle de esta versión. La separación, los diámetros y las ranuras se han estimado. Los pernos de los bujes y otros herrajes modelados por separado quedan fuera de ese recuento.

El tono plateado, el desgaste, el interior y las superficies ocultas son interpretaciones. El panel de instrumentos es ilustrativo. La maqueta se centra en el exterior y no incluye la estructura interna completa, el motor bajo el capó ni la cinemática real del tren. No sirve como plano de fabricación.

## Código

- [main.js](main.js) contiene las secciones de la maqueta, materiales, marcas, cámaras y animación. Ejes en metros aproximados con +x hacia el morro, +y hacia arriba y +z hacia estribor.
- [skin.js](skin.js) distribuye fijaciones a lo largo de las superficies, agrupa la geometría y adapta el detalle a la distancia.
- [index.html](index.html) carga el visor compilado en `viewer.min.js`, que incluye Three.js 0.170.0.
- [build.cjs](build.cjs) genera tanto el visor web como el archivo HTML autónomo. Para regenerarlos desde esta carpeta con Node.js ejecuta los siguientes comandos.

```sh
npm install --no-save --no-package-lock three@0.170.0 esbuild@0.28.2
node build.cjs
```

Las referencias externas se enlazan para consulta. El visor genera la geometría y las texturas localmente.

# @mapconductor/js-pmtiles

The framework-independent half of MapConductor's [PMTiles](https://github.com/protomaps/PMTiles)
raster support: `PMTilesTileProvider` (an archive's raster tiles served through the local tile
server) and `OpenedPMTilesArchive` (opens an archive for a raster layer: tile provider, tile size,
credit). The archive reader itself is `PMTilesArchive` in `@mapconductor/js-sdk-core`.

UI bindings add only the `PMTilesRasterLayer` component: `@mapconductor/vue-pmtiles`, and
`react-pmtiles` later. Moved out of react-pmtiles without behaviour changes
(`OpenedPMTilesArchive` is the module-private `Opened` of its `PMTilesRasterLayer.tsx`).

Apps do not install this directly; it comes with the binding package.

```shell
npm run build
npm test        # node:test, builds src/ with tsup on the fly
```

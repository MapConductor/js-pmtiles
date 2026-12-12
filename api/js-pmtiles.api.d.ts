import { TileProvider, PMTilesArchive, PMTilesHeader, TileRequest } from '@mapconductor/js-sdk-core';

/**
 * Serves the image tiles of a raster archive through the local tile server.
 *
 * The tile goes out as it is stored -- PNG, JPEG, WebP or AVIF -- so nothing
 * is decoded or drawn here. Where the archive has no tile the provider
 * returns null, which the server answers with a transparent tile; a read that
 * failed is thrown, which the server answers with 503 so the map asks again.
 *
 * android-pmtiles' `PMTilesTileProvider` is the same class.
 */
declare class PMTilesTileProvider implements TileProvider {
    /** The archive the tiles are read from. */
    readonly archive: PMTilesArchive;
    private constructor();
    /** The archive's header, as read when it was opened. */
    get header(): PMTilesHeader;
    /**
     * A provider for `archive`.
     *
     * @throws when the archive holds no images (a vector archive is drawn with
     *   `VectorTileLayer` as a `pmtiles://` source)
     */
    static create(archive: PMTilesArchive): Promise<PMTilesTileProvider>;
    /**
     * @param signal aborted when the map stops waiting, and the range read
     *   with it. Chromium does not report the map's own aborts to the tile
     *   server, so there it fires only when the 5 s wait runs out.
     */
    renderTile(request: TileRequest, signal?: AbortSignal): Promise<Uint8Array | null>;
}

/** An archive opened for a raster layer, with what the layer needs to know about it. */
declare class OpenedPMTilesArchive {
    readonly provider: PMTilesTileProvider;
    readonly tileSize: number;
    readonly attribution: string | null;
    readonly routeId: string;
    private constructor();
    static open(url: string, headers: Record<string, string>, tileSize: number | undefined, attribution: string | undefined): Promise<OpenedPMTilesArchive>;
}

export { OpenedPMTilesArchive, PMTilesTileProvider };

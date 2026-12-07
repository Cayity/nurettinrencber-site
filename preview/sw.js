/* Nurettin Rençber — site service worker. HTML her zaman önce ağdan (konser listesi güncel kalsın), görseller önbellekten. */
const CACHE = 'rencber-site-v1';
const OFFLINE = [ '/', '/style.css', '/main.js', '/favicon.svg', '/icon-192.png' ];

self.addEventListener( 'install', ( e ) => {
	e.waitUntil( caches.open( CACHE ).then( ( c ) => c.addAll( OFFLINE ) ).then( () => self.skipWaiting() ) );
} );
self.addEventListener( 'activate', ( e ) => {
	e.waitUntil( caches.keys().then( ( ks ) => Promise.all( ks.filter( ( k ) => k !== CACHE ).map( ( k ) => caches.delete( k ) ) ) ).then( () => self.clients.claim() ) );
} );
self.addEventListener( 'fetch', ( e ) => {
	const req = e.request;
	const url = new URL( req.url );
	if ( req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith( '/api/' ) || url.pathname.startsWith( '/admin' ) ) return;
	const isImg = /\.(webp|jpg|jpeg|png|svg|ico)$/i.test( url.pathname );
	if ( isImg ) {
		e.respondWith( caches.match( req ).then( ( hit ) => hit || fetch( req ).then( ( res ) => {
			if ( res.ok ) { const copy = res.clone(); caches.open( CACHE ).then( ( c ) => c.put( req, copy ) ); }
			return res;
		} ) ) );
		return;
	}
	e.respondWith(
		fetch( req ).then( ( res ) => {
			if ( res.ok ) { const copy = res.clone(); caches.open( CACHE ).then( ( c ) => c.put( req, copy ) ); }
			return res;
		} ).catch( () => caches.match( req ).then( ( hit ) => hit || ( req.mode === 'navigate' ? caches.match( '/' ) : Response.error() ) ) )
	);
} );

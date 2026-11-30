import SwaggerUI from 'swagger-ui-dist/swagger-ui-es-bundle.js';
import 'swagger-ui-dist/swagger-ui.css';

const apiOrigin = new URL(
    document.querySelector('meta[name="api-origin"]').content,
    window.location.origin,
).origin;
const specUrl = document.querySelector('meta[name="openapi-spec-url"]').content;
const stateChangingMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const readCookie = (name) => {
    const prefix = `${name}=`;
    const cookie = document.cookie
        .split(';')
        .map((value) => value.trim())
        .find((value) => value.startsWith(prefix));

    return cookie ? cookie.slice(prefix.length) : null;
};

SwaggerUI({
    dom_id: '#swagger-ui',
    url: specUrl,
    deepLinking: true,
    displayRequestDuration: true,
    persistAuthorization: false,
    tryItOutEnabled: true,
    validatorUrl: null,
    withCredentials: true,
    requestInterceptor: (request) => {
        const requestUrl = new URL(request.url, window.location.origin);
        const method = (request.method || 'GET').toUpperCase();
        const isMindUpApi = requestUrl.pathname.startsWith('/api/')
            || requestUrl.pathname === '/sanctum/csrf-cookie';

        request.credentials = 'same-origin';

        if (
            requestUrl.origin === apiOrigin
            && isMindUpApi
            && stateChangingMethods.has(method)
        ) {
            const encodedToken = readCookie('XSRF-TOKEN');

            if (encodedToken) {
                try {
                    request.headers['X-XSRF-TOKEN'] = decodeURIComponent(encodedToken);
                } catch {
                    // Keep the request unchanged; Laravel will reject an invalid token.
                }
            }
        }

        return request;
    },
});

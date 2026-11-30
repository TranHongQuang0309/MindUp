<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureApiDocumentationIsAccessible
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        abort_unless(config('api_documentation.enabled'), 404);

        if (! app()->environment(['local', 'testing'])) {
            $user = $request->user();

            abort_if($user === null, 401);
            abort_unless(
                $user->status === 'active'
                && $user->hasVerifiedEmail()
                && $user->role === 'admin',
                403
            );
        }

        return $next($request);
    }
}

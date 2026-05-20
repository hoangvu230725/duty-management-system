<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Symfony\Component\HttpFoundation\Response;

class AuthMiddleware
{
    private $externalApiUrl = 'https://external-api.example.com'; // Replace with actual external API URL

    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $action = $request->input('action');
        $token = $request->input('token');
        $userid = $request->input('userid');

        if (!$action || (!$token && !$userid)) {
            return response()->json(['error' => 'Missing action, token or userid'], 400);
        }

        // Temporarily comment out external API call and auto return success
        /*
        // Call external API to verify permission
        $response = Http::post($this->externalApiUrl . '/verify-permission', [
            'action' => $action,
            'token' => $token,
            'userid' => $userid,
        ]);

        if ($response->successful()) {
            $data = $response->json();
            if (isset($data['authorized']) && $data['authorized'] === true) {
                return $next($request);
            } else {
                return response()->json(['error' => 'Unauthorized'], 403);
            }
        } else {
            return response()->json(['error' => 'Permission check failed', 'details' => $response->body()], $response->status());
        }
        */
        
        return $next($request);
        
    }
}
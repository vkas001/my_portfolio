<?php

namespace App\Http\Controllers;

use App\Services\Integrations\GitHubStatsService;
use App\Services\Integrations\GitHubUnavailableException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GitHubController extends Controller
{
    public function __construct(private readonly GitHubStatsService $github) {}

    public function stats(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'username' => ['nullable', 'string', 'max:39', 'regex:/^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/'],
        ]);

        try {
            return response()->json($this->github->stats($validated['username'] ?? null));
        } catch (GitHubUnavailableException $e) {
            return response()->json(['error' => $e->getMessage()], $e->status);
        }
    }
}

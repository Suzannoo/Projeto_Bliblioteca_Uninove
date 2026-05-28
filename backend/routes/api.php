<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BookController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\LoanController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/health', [HealthController::class, 'index']);

// Auth (sem prefixo v1, rate limit em login)
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me',      [AuthController::class, 'me']);
});

// v1 — features
Route::prefix('v1')->middleware('auth:sanctum')->group(function () {
    Route::apiResource('users',      UserController::class);
    Route::apiResource('categories', CategoryController::class)->except(['show']);
    Route::apiResource('books',      BookController::class);

    Route::apiResource('loans', LoanController::class)->only(['index', 'show', 'store']);
    Route::post('/loans/{bookLoan}/return', [LoanController::class, 'return']);

    Route::get('/reports/dashboard',     [ReportController::class, 'dashboard']);
    Route::get('/reports/loans/export',  [ReportController::class, 'exportLoans']);
});

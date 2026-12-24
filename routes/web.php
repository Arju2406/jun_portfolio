<?php

use Illuminate\Support\Facades\Route;

// Single-page portfolio: the static page lives at public/index.html and is served at the site root.
Route::get('/', fn () => response(file_get_contents(public_path('index.html')), 200, [
    'Content-Type' => 'text/html; charset=utf-8',
]));

// Keep old links working.
Route::get('/portfolio', fn () => redirect('/', 301));
Route::get('/portfolio/index.html', fn () => redirect('/', 301));

<?php

use App\Http\Controllers\EnquiryController;
use Illuminate\Support\Facades\Route;

Route::post('/enquiry', [EnquiryController::class, 'send'])->middleware('throttle:5,1');

<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class EnquiryController extends Controller
{
    public function send(Request $request)
    {
        // Hidden field: only bots fill it in
        if ($request->filled('website')) {
            return response()->json(['status' => 1, 'message' => 'Enquiry sent']);
        }

        $data = $request->validate([
            'title'       => ['required', 'string', 'max:120', 'not_regex:/[\r\n]/'],
            'phone'       => ['required', 'string', 'max:20', 'regex:/^\+?(?=(?:\D*\d){8,15}\D*$)[\d\s()\-]+$/'],
            'email'       => ['nullable', 'email', 'max:150'],
            'description' => ['required', 'string', 'min:10', 'max:1500'],
        ]);

        $email = $data['email'] ?? null;

        $body = "Project: {$data['title']}\n"
            . "Phone: {$data['phone']}\n"
            . ($email ? "Email: {$email}\n" : '')
            . "\n{$data['description']}\n";

        try {
            Mail::raw($body, function ($message) use ($data, $email) {
                $message->to('larjun2406@gmail.com')->subject('Project enquiry: ' . $data['title']);
                if ($email) {
                    $message->replyTo($email);
                }
            });
        } catch (\Throwable $e) {
            Log::error('Enquiry mail failed: ' . $e->getMessage());

            return response()->json(['status' => 0, 'message' => 'Enquiry could not be sent'], 500);
        }

        return response()->json(['status' => 1, 'message' => 'Enquiry sent']);
    }
}

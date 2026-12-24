<?php

namespace Tests\Feature;

use Tests\TestCase;

class EnquiryTest extends TestCase
{
    private function payload(array $overrides = []): array
    {
        return array_merge([
            'title' => 'Kitchen website redesign',
            'phone' => '+91 98765 43210',
            'email' => 'visitor@example.com',
            'description' => 'I need a new portfolio and ordering site for my business.',
            'website' => '',
        ], $overrides);
    }

    public function test_a_valid_enquiry_is_accepted(): void
    {
        $this->postJson('/api/enquiry', $this->payload())
            ->assertOk()
            ->assertJson(['status' => 1, 'message' => 'Enquiry sent']);
    }

    public function test_an_email_is_optional(): void
    {
        $this->postJson('/api/enquiry', $this->payload(['email' => null]))
            ->assertOk()
            ->assertJson(['status' => 1]);
    }

    public function test_the_honeypot_field_silently_accepts_bots(): void
    {
        $this->postJson('/api/enquiry', ['website' => 'https://spam.example'])
            ->assertOk()
            ->assertJson(['status' => 1]);
    }

    public function test_invalid_enquiries_are_rejected(): void
    {
        $this->postJson('/api/enquiry', [
            'title' => "Bad\nTitle",
            'phone' => 'abc',
            'email' => 'not-an-email',
            'description' => 'short',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'phone', 'email', 'description']);
    }
}

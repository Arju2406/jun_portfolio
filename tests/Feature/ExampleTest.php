<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_the_root_url_redirects_to_the_portfolio(): void
    {
        $this->get('/')->assertRedirect('/portfolio/index.html');
    }

    public function test_the_portfolio_page_is_served(): void
    {
        $this->assertFileExists(public_path('portfolio/index.html'));
    }
}

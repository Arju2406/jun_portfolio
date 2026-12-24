<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_the_portfolio_is_served_at_the_root(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertSee('<title>Arjun L portfolio</title>', false);
    }

    public function test_the_portfolio_assets_live_in_the_public_root(): void
    {
        foreach (['index.html', 'icons.js', 'scenes.js'] as $file) {
            $this->assertFileExists(public_path($file));
        }
    }

    public function test_old_portfolio_urls_redirect_to_the_root(): void
    {
        $this->get('/portfolio/index.html')->assertRedirect('/');
    }
}

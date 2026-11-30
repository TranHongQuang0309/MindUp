<?php

return [
    'enabled' => env(
        'API_DOCUMENTATION_ENABLED',
        in_array(env('APP_ENV', 'production'), ['local', 'testing'], true)
    ),

    'spec_path' => base_path('../docs/openapi.yaml'),
];

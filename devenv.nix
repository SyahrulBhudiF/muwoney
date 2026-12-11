{
  pkgs,
  ...
}:

let
  database = {
    name = "muwoney_db";
    user = "muwoney";
    password = "ilovemuwoney";
  };
in
{
  languages.rust.enable = true;

  languages.javascript = {
    enable = true;
    package = pkgs.nodejs_24;
    npm = {
      enable = true;
      install.enable = true;
    };
  };

  services.postgres = {
    enable = true;
    package = pkgs.postgresql_18;
    port = 5432;
    extensions = ps: [ ps.pgvector ];
    listen_addresses = "127.0.0.1";
    initialDatabases = [
      {
        inherit (database) name user;
        pass = database.password;
        # The test harness clones the database for each test run.
        initialSQL = ''ALTER ROLE "${database.user}" CREATEDB;'';
      }
    ];
  };

  services.redis.enable = true;

  env = {
    DATABASE_URL = "postgres://${database.user}:${database.password}@127.0.0.1:5432/${database.name}";
    REDIS_URL = "redis://127.0.0.1:6379";
  };

  processes = {
    server = {
      exec = ''
        cargo run --quiet -- migrate
        exec npm run dev:server
      '';
      after = [
        "devenv:processes:postgres"
        "devenv:processes:redis"
      ];
    };

    queue = {
      exec = "npm run dev:queue";
      after = [
        "devenv:processes:postgres"
        "devenv:processes:redis"
      ];
    };

    vite.exec = "npm run dev:vite";

    # Watcher-free processes for the supervised portal service, which cannot rely on inotify.
    serve = {
      exec = ''
        cargo run --quiet -- migrate
        exec cargo run -- serve
      '';
      after = [
        "devenv:processes:postgres"
        "devenv:processes:redis"
      ];
      start.enable = false;
    };

    worker = {
      exec = "cargo run -- queue:work";
      after = [
        "devenv:processes:postgres"
        "devenv:processes:redis"
      ];
      start.enable = false;
    };

    # Builds the assets the portal serves, since an HTTPS portal cannot load the HTTP dev server.
    watch = {
      exec = "vp build --watch";
      start.enable = false;
    };
  };

  scripts.setup.exec = ''
    if [ ! -f .env ]; then
      cp .env.example .env
      sed -i.bak "s|^DATABASE_URL=.*|DATABASE_URL=$DATABASE_URL|" .env
      rm -f .env.bak
      echo "Created .env from .env.example"
    fi

    cargo run --quiet -- key:generate
    npm run build
  '';

  dotenv.disableHint = true;

  enterShell = ''
    if [ -t 1 ]; then
      echo "muwoney: run 'setup' once, then 'devenv up' to start the app on http://localhost:8000"
    fi
  '';
}

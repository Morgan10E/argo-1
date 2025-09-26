# argo
Django-powered AI scavenger hunt game

## Setup
1. Install [poetry](https://python-poetry.org/docs/).
2. Run `poetry install` in the top-level project directory.
    - You can run `poetry config virtualenvs.in-project true` to keep your .venv within the project.

## Running
1. Run `poetry run pip freeze > requirements.txt` so that the Docker containers will be able to install the current dependencies.
2. Use .env.sample as a reference to create and populate an `.env.dev` file.
3. Run `docker compose -f compose.dev.yml up --build -d`

## Testing
1. Run `poetry run pytest` to run Python tests.


## TODO
1. ~Build 'wait' type, 'waiting' and 'triggered' statuses~
2. ~Build 'game instance' - game can be created from a template~
3. ~Build game viewing page; game viewing page allows user to manually trigger nodes~
4. ~Build 'logic' type; this requires additional metadata (such as which logic type it is), which means we need to figure out how we want to structure that metadata~
5. Game viewing page shows live updates; https://stackoverflow.com/questions/56913676/dynamic-updates-in-real-time-to-a-django-template
- Make a 'room' per game that clients can connect to
- Add events (somehow) to that room when nodes are updated
6. Build Node -> Client(?) mapping. Goal: allow clients to be ignorant of which game they are in, which node they need to activate/wait for. They should be connected to the orchestrator and made available for use ('hello, this is my unique ID'; analogy of Bluetooth pairing), and the orchestrator allows the user to attach the clients to various nodes ('client activated' -> 'wait node triggered'; 'client polled' -> 'action node status').

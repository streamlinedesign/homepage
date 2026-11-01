SHELL := bash
.DEFAULT_GOAL := help

# ---- Project ----------------------------------------------------------------
# homepage: the static Streamline homepage (index.html, css/, js/). Port from
# PORTS.md in streamlinedesign/template; .env overrides. GitHub Pages deploys
# main, so DROPLET is unused.
NAME     ?= homepage
KIND     ?= static
PORT     ?= 4140
DROPLET  ?=
# -----------------------------------------------------------------------------

-include .env
export

VERSION := $(shell cat VERSION 2>/dev/null || echo 0.0.0)
NOT_USED = @echo "make $@: not used in this project"

help: ## List targets
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F ':.*## ' '{printf "  %-14s %s\n", $$1, $$2}'

dev: ## Serve the page on PORT (open http://localhost:4140)
	@echo "On your phone: http://$$(hostname -I 2>/dev/null | cut -d' ' -f1 || ipconfig getifaddr en0):$(PORT)"
	npx --yes serve -l tcp://0.0.0.0:$(PORT) .

test: ## All tests
	@echo "no tests yet"

build: ## Production build
	@echo "nothing to build (static)"

lint: ## Format and lint
	@echo "no linter configured"

db-reset: ## Drop and recreate the local database, run migrations
	$(NOT_USED)

db-seed: ## Load demo data from seed/
	$(NOT_USED)

psql: ## Shell on the local database
	$(NOT_USED)

deploy: ## GitHub Pages publishes main; nothing to ship
	$(NOT_USED)

release: ## Tag VERSION, move Unreleased in CHANGELOG.md, push the tag
	@test "$$(git branch --show-current)" = main || { echo "release from main only"; exit 1; }
	@git diff --quiet || { echo "commit first"; exit 1; }
	@grep -q "## \[Unreleased\]" CHANGELOG.md || { echo "CHANGELOG.md needs an Unreleased section"; exit 1; }
	sed -i.bak "s/## \[Unreleased\]/## [Unreleased]\n\n## [$(VERSION)] - $$(date +%Y-%m-%d)/" CHANGELOG.md && rm CHANGELOG.md.bak
	git commit -am "Release $(VERSION)"
	git tag -a v$(VERSION) -m "v$(VERSION)"
	git push && git push --tags

configure-repo: ## One-time GitHub settings: auto-merge, Actions may open PRs, main protected, hold label
	@repo=$$(gh repo view --json nameWithOwner --jq .nameWithOwner); \
	gh api -X PATCH repos/$$repo -F allow_auto_merge=true -F delete_branch_on_merge=true -F allow_squash_merge=true >/dev/null; \
	gh api -X PUT repos/$$repo/actions/permissions/workflow -F default_workflow_permissions=write -F can_approve_pull_request_reviews=true >/dev/null; \
	gh api -X PUT repos/$$repo/branches/main/protection --input - >/dev/null <<< '{"required_status_checks":{"strict":false,"contexts":["ci"]},"enforce_admins":false,"required_pull_request_reviews":null,"restrictions":null,"allow_force_pushes":false,"allow_deletions":false}'; \
	gh label create hold --color B60205 --description "Do not auto-merge" --force >/dev/null; \
	echo "$$repo configured"

clean: ## Remove build output
	rm -rf .dev-server

.PHONY: help dev test build lint db-reset db-seed psql deploy release configure-repo clean

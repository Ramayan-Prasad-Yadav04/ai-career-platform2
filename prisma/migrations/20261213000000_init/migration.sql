-- CareerPath AI — Initial PostgreSQL Migration
-- Enforces strict type safety, domain constraints, JSONB schema validation,
-- and cascading foreign key integrity at the database engine level.

-- ============================================================================
-- 1. Enum Types
-- ============================================================================

CREATE TYPE "user_role" AS ENUM ('student', 'admin');

CREATE TYPE "roadmap_status" AS ENUM ('draft', 'active', 'completed', 'archived');

CREATE TYPE "node_status" AS ENUM ('pending', 'in_progress', 'completed');

-- ============================================================================
-- 2. Immutable Validation Helpers (for strict CHECK constraints)
-- ============================================================================

-- Validates that a JSONB value is an array of non-empty strings.
CREATE FUNCTION "jsonb_is_nonempty_string_array"("arr" JSONB)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
STRICT
AS $$
    SELECT jsonb_typeof("arr") = 'array'
       AND NOT EXISTS (
           SELECT 1
           FROM jsonb_array_elements("arr") AS elem
           WHERE jsonb_typeof(elem) <> 'string'
              OR char_length(btrim(elem #>> '{}')) = 0
       );
$$;

-- Validates that every element in a TEXT[] array is a valid HTTP(S) URL.
CREATE FUNCTION "text_array_are_http_urls"("urls" TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
STRICT
AS $$
    SELECT NOT EXISTS (
        SELECT 1
        FROM unnest("urls") AS u
        WHERE u !~* '^https?://[^\s/$.?#].[^\s]*$'
    );
$$;

-- Trigger function to automatically maintain updated_at timestamps
CREATE FUNCTION "set_updated_at"()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW."updated_at" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

-- ============================================================================
-- 3. Tables & Strict Constraints
-- ============================================================================

CREATE TABLE "users" (
    "id"         UUID          NOT NULL DEFAULT gen_random_uuid(),
    "name"       VARCHAR(120)  NOT NULL,
    "email"      VARCHAR(255)  NOT NULL,
    "role"       "user_role"   NOT NULL DEFAULT 'student',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_users" PRIMARY KEY ("id"),
    CONSTRAINT "uq_users_email" UNIQUE ("email"),
    CONSTRAINT "chk_users_name_nonempty" CHECK (char_length(btrim("name")) > 0),
    CONSTRAINT "chk_users_email_format" CHECK (
        "email" ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    )
);

CREATE TABLE "user_profiles" (
    "id"              UUID           NOT NULL DEFAULT gen_random_uuid(),
    "user_id"         UUID           NOT NULL,
    "github_username" VARCHAR(39),
    "manual_profile"  JSONB          NOT NULL,
    "created_at"      TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at"      TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_user_profiles" PRIMARY KEY ("id"),
    CONSTRAINT "uq_user_profiles_user_id" UNIQUE ("user_id"),
    CONSTRAINT "uq_user_profiles_github_username" UNIQUE ("github_username"),

    CONSTRAINT "fk_user_profiles_user"
        FOREIGN KEY ("user_id")
        REFERENCES "users" ("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    -- GitHub usernames: 1-39 chars, alphanumeric or single hyphens, cannot start/end with '-'
    CONSTRAINT "chk_user_profiles_github_username" CHECK (
        "github_username" IS NULL
        OR "github_username" ~ '^[A-Za-z0-9]([A-Za-z0-9-]{0,37}[A-Za-z0-9])?$'
    ),

    -- Strict JSONB contract for:
    -- {
    --   "interests": string[],
    --   "academics": { "degree": string, "stream": string, "sem": int, "CGPA": number }
    -- }
    CONSTRAINT "chk_user_profiles_manual_profile_schema" CHECK (
        jsonb_typeof("manual_profile") = 'object'
        AND "manual_profile" ?& ARRAY['interests', 'academics']
        AND "jsonb_is_nonempty_string_array"("manual_profile" -> 'interests')
        AND jsonb_typeof("manual_profile" -> 'academics') = 'object'
        AND ("manual_profile" -> 'academics') ?& ARRAY['degree', 'stream', 'sem', 'CGPA']
        AND jsonb_typeof("manual_profile" -> 'academics' -> 'degree') = 'string'
        AND char_length(btrim("manual_profile" -> 'academics' ->> 'degree')) > 0
        AND jsonb_typeof("manual_profile" -> 'academics' -> 'stream') = 'string'
        AND char_length(btrim("manual_profile" -> 'academics' ->> 'stream')) > 0
        AND CASE
            WHEN jsonb_typeof("manual_profile" -> 'academics' -> 'sem') = 'number' THEN
                ("manual_profile" -> 'academics' ->> 'sem')::numeric >= 1
                AND ("manual_profile" -> 'academics' ->> 'sem')::numeric <= 16
                AND ("manual_profile" -> 'academics' ->> 'sem')::numeric
                    = trunc(("manual_profile" -> 'academics' ->> 'sem')::numeric)
            ELSE false
        END
        AND CASE
            WHEN jsonb_typeof("manual_profile" -> 'academics' -> 'CGPA') = 'number' THEN
                ("manual_profile" -> 'academics' ->> 'CGPA')::numeric >= 0
                AND ("manual_profile" -> 'academics' ->> 'CGPA')::numeric <= 10
            ELSE false
        END
    )
);

CREATE TABLE "roadmaps" (
    "id"          UUID             NOT NULL DEFAULT gen_random_uuid(),
    "user_id"     UUID             NOT NULL,
    "target_role" VARCHAR(150)     NOT NULL,
    "status"      "roadmap_status" NOT NULL DEFAULT 'active',
    "created_at"  TIMESTAMPTZ(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at"  TIMESTAMPTZ(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_roadmaps" PRIMARY KEY ("id"),

    CONSTRAINT "fk_roadmaps_user"
        FOREIGN KEY ("user_id")
        REFERENCES "users" ("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT "chk_roadmaps_target_role_nonempty" CHECK (
        char_length(btrim("target_role")) > 0
    )
);

CREATE TABLE "roadmap_nodes" (
    "id"              UUID          NOT NULL DEFAULT gen_random_uuid(),
    "roadmap_id"      UUID          NOT NULL,
    "title"           VARCHAR(200)  NOT NULL,
    "description"     TEXT          NOT NULL,
    "category"        VARCHAR(80)   NOT NULL,
    "estimated_hours" INTEGER       NOT NULL,
    "resources"       TEXT[]        NOT NULL DEFAULT ARRAY[]::TEXT[],
    "status"          "node_status" NOT NULL DEFAULT 'pending',
    "position"        INTEGER       NOT NULL DEFAULT 0,
    "created_at"      TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at"      TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_roadmap_nodes" PRIMARY KEY ("id"),

    CONSTRAINT "fk_roadmap_nodes_roadmap"
        FOREIGN KEY ("roadmap_id")
        REFERENCES "roadmaps" ("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT "chk_roadmap_nodes_title_nonempty" CHECK (
        char_length(btrim("title")) > 0
    ),
    CONSTRAINT "chk_roadmap_nodes_category_nonempty" CHECK (
        char_length(btrim("category")) > 0
    ),
    CONSTRAINT "chk_roadmap_nodes_estimated_hours" CHECK (
        "estimated_hours" > 0 AND "estimated_hours" <= 1000
    ),
    CONSTRAINT "chk_roadmap_nodes_position" CHECK (
        "position" >= 0
    ),
    CONSTRAINT "chk_roadmap_nodes_resources_urls" CHECK (
        "text_array_are_http_urls"("resources")
    )
);

-- ============================================================================
-- 4. Indexes
-- ============================================================================

-- Case-insensitive email uniqueness (prevents Alice@edu.in vs alice@edu.in)
CREATE UNIQUE INDEX "uq_users_email_lower"
    ON "users" (LOWER("email"));

-- Case-insensitive GitHub handle uniqueness (NULLs allowed & ignored)
CREATE UNIQUE INDEX "uq_user_profiles_github_lower"
    ON "user_profiles" (LOWER("github_username"))
    WHERE "github_username" IS NOT NULL;

CREATE INDEX "idx_users_role"
    ON "users" ("role");

-- Enables fast JSONB containment queries (e.g., interests @> '["AI"]')
CREATE INDEX "idx_user_profiles_manual_profile_gin"
    ON "user_profiles" USING GIN ("manual_profile");

CREATE INDEX "idx_roadmaps_user_status"
    ON "roadmaps" ("user_id", "status");

CREATE INDEX "idx_roadmaps_user_created_at"
    ON "roadmaps" ("user_id", "created_at" DESC);

CREATE INDEX "idx_roadmap_nodes_roadmap_status"
    ON "roadmap_nodes" ("roadmap_id", "status");

CREATE INDEX "idx_roadmap_nodes_roadmap_position"
    ON "roadmap_nodes" ("roadmap_id", "position");

CREATE INDEX "idx_roadmap_nodes_roadmap_category"
    ON "roadmap_nodes" ("roadmap_id", "category");

-- ============================================================================
-- 5. Triggers
-- ============================================================================

CREATE TRIGGER "trg_users_updated_at"
    BEFORE UPDATE ON "users"
    FOR EACH ROW EXECUTE FUNCTION "set_updated_at"();

CREATE TRIGGER "trg_user_profiles_updated_at"
    BEFORE UPDATE ON "user_profiles"
    FOR EACH ROW EXECUTE FUNCTION "set_updated_at"();

CREATE TRIGGER "trg_roadmaps_updated_at"
    BEFORE UPDATE ON "roadmaps"
    FOR EACH ROW EXECUTE FUNCTION "set_updated_at"();

CREATE TRIGGER "trg_roadmap_nodes_updated_at"
    BEFORE UPDATE ON "roadmap_nodes"
    FOR EACH ROW EXECUTE FUNCTION "set_updated_at"();

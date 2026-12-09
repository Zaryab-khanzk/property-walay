import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch


BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))

_REQUIRED_SETTINGS = {
    "SUPABASE_URL": "https://unit-test.supabase.co",
    "SUPABASE_SECRET_KEY": "unit-test-placeholder",
    "DATABASE_URL": "postgresql://test:test@localhost/test",
}

with patch.dict(os.environ, _REQUIRED_SETTINGS, clear=True):
    from app.core.configs.config import Settings


class TestSettingsDefaults(unittest.TestCase):
    def test_redis_configuration_is_optional_for_local_startup(self):
        settings = Settings(
            SUPABASE_URL=_REQUIRED_SETTINGS["SUPABASE_URL"],
            SUPABASE_SECRET_KEY=_REQUIRED_SETTINGS["SUPABASE_SECRET_KEY"],
            DATABASE_URL=_REQUIRED_SETTINGS["DATABASE_URL"],
            _env_file=None,
        )

        self.assertEqual(settings.REDIS_HOST, "127.0.0.1")
        self.assertEqual(settings.REDIS_PORT, 6379)
        self.assertIsNone(settings.REDIS_USERNAME)
        self.assertIsNone(settings.REDIS_PASSWORD)


if __name__ == "__main__":
    unittest.main()

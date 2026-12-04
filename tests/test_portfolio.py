import os
import shutil
import tempfile
import unittest
from pathlib import Path

# Isolate the CMS DB before importing its seed-on-startup module.
ROOT = Path(__file__).resolve().parents[1]
_TMP = tempfile.mkdtemp(prefix="eddy-portfolio-test-")
os.environ["PORTFOLIO_DB"] = str(Path(_TMP) / "test.db")
os.environ["PORTFOLIO_PUBLIC_READONLY"] = "1"
from fastapi.testclient import TestClient
import app as portfolio

class PortfolioReleaseTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(portfolio.app)

    @classmethod
    def tearDownClass(cls):
        cls.client.close()
        shutil.rmtree(_TMP, ignore_errors=True)

    def test_pages_assets_and_game_preserved(self):
        for route in ('/', '/index.html', '/projects.html', '/cyberlab.html', '/about.html', '/contact.html', '/game.html', '/game.js', '/game-engine.js', '/game-levels.js', '/game-art.js', '/game.css', '/game-2d.html', '/game3d.js', '/game3d-engine.js', '/game3d-renderer.js', '/game3d-software.js', '/game3d-style.js', '/game3d-outline.js', '/game-three.js', '/game-three.LICENSE.txt', '/services.html', '/styles.css', '/script.js', '/EDDY_BIEGON_CV.docx'):
            self.assertEqual(self.client.get(route).status_code, 200, route)
        html=self.client.get('/').text
        self.assertIn('href="game.html"', html)
        self.assertNotIn('id="packet-grid"', html)
        game=self.client.get('/game.html').text
        self.assertIn('id="action-canvas"', game)
        self.assertIn('id="mission-start"', game)
        self.assertIn('id="pause-button"', game)
        self.assertIn('src="game3d.js?v=ink-steel-2"', game)
        self.assertIn('data-action="forward"', game)
        self.assertIn('href="game-2d.html"', game)
        self.assertIn('src="game.js"', self.client.get('/game-2d.html').text)
        self.assertIn('javascript', self.client.get('/game-three.js').headers['content-type'])
        self.assertIn('nexusdesk-demo.onrender.com', html)
        self.assertIn('securescan-demo.onrender.com', html)

    def test_both_projects_publicly_featured(self):
        r=self.client.get('/api/projects')
        self.assertEqual(r.status_code, 200)
        data=r.json()
        self.assertTrue(any('NexusDesk' in p['title'] and p['featured'] for p in data))
        self.assertTrue(any('SecureScan' in p['title'] and p['featured'] for p in data))
        self.assertTrue(any(p['title'] == 'KNLS Website' for p in data))
        self.assertTrue(any(p['title'] == 'Mint Dental Centre' for p in data))

    def test_public_admin_locked(self):
        for path in ('/admin', '/admin/login', '/admin/setup', '/api/admin/all', '/api/admin/projects'):
            self.assertEqual(self.client.get(path).status_code, 404, path)
            self.assertEqual(self.client.post(path).status_code, 404, path)

    def test_health_readonly(self):
        self.assertEqual(self.client.get('/health').json(), {'status':'ok','read_only':True})
        self.assertEqual(self.client.get('/').headers.get('x-content-type-options'), 'nosniff')

if __name__ == '__main__': unittest.main()


class NavigationTests(unittest.TestCase):
    def test_game_navigation_and_legacy_routes(self):
        with TestClient(portfolio.app) as client:
            for page in ['index','about','experience','projects','cyberlab','certifications','contact','services']:
                html=client.get('/'+page+'.html').text
                self.assertIn('class="nav-game"',html)
                self.assertIn('href="game.html"',html)
                self.assertIn('href="services.html"',html)
                self.assertIn('aria-controls="primary-navigation"',html)
            for route in ['/game','/packet-defender']:
                result=client.get(route)
                self.assertEqual(result.status_code,200)
                self.assertIn('id="action-canvas"',result.text)

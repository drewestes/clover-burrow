"""Check the two distributions against the source media without network access."""
import base64
import json
import re
import unittest

from build import BASE, SRC, TRACKS, CALLS


class GameBuild(unittest.TestCase):
    def test_published_game(self):
        entry = (BASE / 'docs/index.html').read_text(encoding='utf-8')
        page = (BASE / 'docs/play.html').read_text(encoding='utf-8')
        self.assertIn('<title>Clover Burrow by Drew Estes</title>', entry)
        self.assertIn('href="favicon.png"', entry)
        self.assertIn("frame.src='play.html'", entry)
        self.assertNotIn('<iframe', entry)
        self.assertNotIn("const SAVE=", entry)
        for name in ['clover-burrow-twilight.webp', 'workbench-top.webp', 'welcome.webp']:
            self.assertIn('media/' + name, page if name == 'welcome.webp' else entry)
            self.assertEqual((BASE/'art'/name).read_bytes(), (BASE/'docs/media'/name).read_bytes())
        for line in ['Welcome to', 'Clover Burrow.', 'A relaxing game for the silly and the curious.',
                     'Start Digging', "One of Kiki's favorites"]:
            self.assertIn(line, page)
        self.assertIn('<title>Clover Burrow by Drew Estes</title>', page)
        self.assertIn('property="og:title" content="Clover Burrow by Drew Estes"', page)
        self.assertIn('rel="icon" id="favicon" type="image/png" sizes="32x32" href="favicon.png"', page)
        self.assertEqual((BASE / 'docs/favicon.png').read_bytes(), (BASE / 'art/groundhog.png').read_bytes())
        self.assertIn("const SAVE='cloverburrow-1'", page)
        self.assertNotIn('/*PIANO_KEYS*/', page)
        self.assertNotIn('/*BEAK_TIMING*/', page)
        self.assertNotIn('GAMECODE', page)
        self.assertIn('clover-burrow.png', page)
        self.assertTrue((BASE / 'docs/clover-burrow.png').is_file())
        self.assertTrue((BASE / 'docs/.nojekyll').is_file())
        self.assertEqual(len(TRACKS), 20)
        self.assertEqual((TRACKS[4], TRACKS[19]), ("galliard", "jam"))
        recordings = json.loads(re.search(r'const radioTapes=(.+);', page).group(1))
        self.assertEqual(len(recordings), len(TRACKS))
        for name, recording in zip(TRACKS, recordings):
            with self.subTest(name=name):
                if name in CALLS:
                    data = base64.b64decode(recording, validate=True)
                else:
                    self.assertEqual(recording['url'], f'media/{name}.mp3')
                    data = (BASE / 'docs' / recording['url']).read_bytes()
                self.assertEqual(data, (SRC / 'radio' / (name + '.mp3')).read_bytes())
        for name in ['dust', 'pearl', 'ember']:
            self.assertIn(f"load('media/{name}.webp')", page)
            self.assertEqual((SRC / (name + '.webp')).read_bytes(),
                             (BASE / f'docs/media/{name}.webp').read_bytes())

    @unittest.skipUnless((BASE / 'dist/index.html').exists(), "Run build.py --offline to test the portable copy")
    def test_offline_game(self):
        entry = (BASE / 'dist/index.html').read_text(encoding='utf-8')
        def payload(tag):
            return json.loads(entry.split('id="' + tag + '">', 1)[1].split('</script>', 1)[0])
        page = payload('game-page') + payload('game-code')
        self.assertIn('frame.srcdoc=', entry)
        self.assertNotIn("frame.src='play.html'", entry)
        self.assertIn('Start Digging', page)
        self.assertIn('<title>Clover Burrow by Drew Estes</title>', page)
        icon = base64.b64encode((BASE / 'art/groundhog.png').read_bytes()).decode('ascii')
        self.assertIn('href="data:image/png;base64,' + icon + '"', page)
        self.assertEqual((TRACKS[4], TRACKS[19]), ("galliard", "jam"))
        recordings = json.loads(re.search(r'const radioTapes=(.+);', page).group(1))
        self.assertEqual(len(recordings), len(TRACKS))
        for key, value in zip(TRACKS, recordings):
            self.assertEqual(base64.b64decode(value, validate=True),
                             (SRC / 'radio' / (key + '.mp3')).read_bytes())
        self.assertEqual(page.count("load('data:image/webp;base64,"), 3)

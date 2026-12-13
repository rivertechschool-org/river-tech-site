"""Regression: merged production cells must not shift Tuesday through Friday."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from index_website import BASE, Page


class ClassSchedule(unittest.TestCase):
    def test_merged_monday_and_no_wednesday(self):
        page = Page(BASE + 'pages/family-hub.html')
        page.feed("""
        <div id="panel-home"><table class="schedule-table">
        <tr><th>Time</th><th>Monday</th><th>Tuesday</th><th>Thursday</th><th>Friday</th></tr>
        <tr><td>10:25</td><td rowspan="2">Music</td><td>Finance</td><td>Writing</td><td>Robotics</td></tr>
        <tr><td>11:05</td><td>Leadership</td><td>Debate</td><td>AI</td></tr>
        <tr><td>Lunch</td><td colspan="4">Break</td></tr>
        </table></div><table><tr><td>Other</td></tr></table>""")
        text = page.sections()[0][2]
        self.assertIn('Homeschool · 11:05 | Tuesday: Leadership | Thursday: Debate | Friday: AI', text)
        self.assertIn('Monday/Tuesday/Thursday/Friday: Break', text)
        self.assertNotIn('Wednesday', text)
        self.assertNotIn('Homeschool · Other', text)


if __name__ == '__main__':
    unittest.main()

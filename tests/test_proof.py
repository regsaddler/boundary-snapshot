"""Check both enumerations against an explicit pair of opposite logs."""
import unittest
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path

from proof import compare, verify


def output(main):
    stream = StringIO()
    with redirect_stdout(stream):
        main()
    return stream.getvalue()


class ReleaseTableTests(unittest.TestCase):
    def test_checked_in_table(self):
        table = Path(__file__).resolve().parents[1] / "proof" / "result.txt"
        self.assertEqual(output(verify.main), table.read_text(encoding="utf-8"))

    def test_both_methods_find_the_same_opposite_pair(self):
        masks = ("01101001", "10010110")
        rows = [s.split() for s in output(verify.main).splitlines()
                if s.startswith(("A ", "B "))]
        self.assertEqual(len(rows), 8)
        for column, mask in enumerate(masks, start=3):
            self.assertEqual([row[column] for row in rows],
                             ["allow" if bit == "1" else "deny" for bit in mask])
        self.assertIn("Matching logs, yes=1: " + " ".join(masks),
                      output(compare.main).splitlines())

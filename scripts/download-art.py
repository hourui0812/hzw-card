"""Compatibility entry point: collect all curated expansion artwork."""
import runpy
from pathlib import Path
runpy.run_path(str(Path(__file__).with_name('collect-art.py')),run_name='__main__')

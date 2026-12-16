"""No printed art in the design sheets."""
import numpy as np
_blank = np.full((64, 64, 3), 255, 'uint8')
def page(st, t): return _blank, {}

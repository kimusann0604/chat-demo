"""Sandboxed Python code execution."""
import sys
import io
import signal
from typing import Any
from contextlib import redirect_stdout, redirect_stderr


class TimeoutError(Exception):
    """Raised when code execution times out."""
    pass


class SecurityError(Exception):
    """Raised when code attempts forbidden operations."""
    pass


# Restricted builtins - remove dangerous functions
SAFE_BUILTINS = {
    'abs': abs,
    'all': all,
    'any': any,
    'ascii': ascii,
    'bin': bin,
    'bool': bool,
    'bytearray': bytearray,
    'bytes': bytes,
    'callable': callable,
    'chr': chr,
    'complex': complex,
    'dict': dict,
    'divmod': divmod,
    'enumerate': enumerate,
    'filter': filter,
    'float': float,
    'format': format,
    'frozenset': frozenset,
    'getattr': getattr,
    'hasattr': hasattr,
    'hash': hash,
    'hex': hex,
    'id': id,
    'int': int,
    'isinstance': isinstance,
    'issubclass': issubclass,
    'iter': iter,
    'len': len,
    'list': list,
    'map': map,
    'max': max,
    'min': min,
    'next': next,
    'oct': oct,
    'ord': ord,
    'pow': pow,
    'print': print,
    'range': range,
    'repr': repr,
    'reversed': reversed,
    'round': round,
    'set': set,
    'slice': slice,
    'sorted': sorted,
    'str': str,
    'sum': sum,
    'tuple': tuple,
    'type': type,
    'zip': zip,
    '__import__': None,  # Disable imports
}

# Forbidden module names
FORBIDDEN_MODULES = {
    'os', 'sys', 'subprocess', 'shutil', 'pathlib',
    'socket', 'requests', 'urllib', 'http',
    'pickle', 'shelve', 'marshal',
    'ctypes', 'multiprocessing', 'threading',
    '__builtins__',
}


def _timeout_handler(signum, frame):
    raise TimeoutError("Code execution timed out")


def _check_code_safety(code: str) -> None:
    """Check if code contains potentially dangerous patterns."""
    dangerous_patterns = [
        'import os',
        'import sys',
        'import subprocess',
        '__import__',
        'eval(',
        'exec(',
        'open(',
        'file(',
        'compile(',
        'globals(',
        'locals(',
        '__class__',
        '__bases__',
        '__subclasses__',
        '__mro__',
        '__code__',
        '__globals__',
    ]

    code_lower = code.lower()
    for pattern in dangerous_patterns:
        if pattern.lower() in code_lower:
            raise SecurityError(f"Forbidden pattern detected: {pattern}")


def execute_in_sandbox(
    code: str,
    timeout: int = 30,
    max_output_lines: int = 100
) -> dict[str, Any]:
    """
    Execute Python code in a sandboxed environment.

    Args:
        code: Python code to execute
        timeout: Maximum execution time in seconds
        max_output_lines: Maximum number of output lines to return

    Returns:
        dict with 'success', 'output', 'error', and 'truncated' keys
    """
    # Check for dangerous code patterns
    try:
        _check_code_safety(code)
    except SecurityError as e:
        return {
            'success': False,
            'output': '',
            'error': str(e),
            'truncated': False
        }

    # Capture stdout and stderr
    stdout_capture = io.StringIO()
    stderr_capture = io.StringIO()

    # Create restricted globals
    restricted_globals = {
        '__builtins__': SAFE_BUILTINS,
        '__name__': '__main__',
    }

    # Add safe modules
    import math
    import json
    import re
    import datetime
    import random
    import itertools
    import functools
    import collections

    restricted_globals['math'] = math
    restricted_globals['json'] = json
    restricted_globals['re'] = re
    restricted_globals['datetime'] = datetime
    restricted_globals['random'] = random
    restricted_globals['itertools'] = itertools
    restricted_globals['functools'] = functools
    restricted_globals['collections'] = collections

    result = {
        'success': False,
        'output': '',
        'error': '',
        'truncated': False
    }

    # Set up timeout (Unix only)
    old_handler = None
    if hasattr(signal, 'SIGALRM'):
        old_handler = signal.signal(signal.SIGALRM, _timeout_handler)
        signal.alarm(timeout)

    try:
        with redirect_stdout(stdout_capture), redirect_stderr(stderr_capture):
            exec(code, restricted_globals)

        result['success'] = True

    except TimeoutError as e:
        result['error'] = str(e)
    except SecurityError as e:
        result['error'] = str(e)
    except Exception as e:
        result['error'] = f"{type(e).__name__}: {str(e)}"
    finally:
        # Cancel timeout
        if hasattr(signal, 'SIGALRM'):
            signal.alarm(0)
            if old_handler:
                signal.signal(signal.SIGALRM, old_handler)

    # Get output
    output = stdout_capture.getvalue()
    stderr_output = stderr_capture.getvalue()

    if stderr_output:
        if result['error']:
            result['error'] += '\n' + stderr_output
        else:
            result['error'] = stderr_output

    # Truncate output if needed
    output_lines = output.split('\n')
    if len(output_lines) > max_output_lines:
        output_lines = output_lines[:max_output_lines]
        output_lines.append(f'... (truncated, showing {max_output_lines} of {len(output.split(chr(10)))} lines)')
        result['truncated'] = True

    result['output'] = '\n'.join(output_lines)

    return result

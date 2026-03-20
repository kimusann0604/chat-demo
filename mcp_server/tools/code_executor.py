"""Python Code Executor Tool with sandbox and output filtering."""
from typing import Any
from ..utils.sandbox import execute_in_sandbox


class CodeExecutorTool:
    """
    Execute Python code in a sandboxed environment.

    Features:
    - Safe execution with restricted builtins
    - Timeout enforcement
    - Output filtering (as recommended by Anthropic blog)
    - Prevents dangerous operations (file I/O, network, etc.)
    """

    def __init__(self):
        self.execution_history: list[dict] = []
        self.persistent_state: dict[str, Any] = {}

    def execute(
        self,
        code: str,
        timeout: int = 30,
        filter_output: bool = True,
        max_output_lines: int = 100
    ) -> dict:
        """
        Execute Python code safely.

        Args:
            code: Python code to execute
            timeout: Maximum execution time in seconds
            filter_output: Whether to truncate large outputs
            max_output_lines: Maximum lines to return if filtering

        Returns:
            dict with execution results
        """
        # Execute in sandbox
        result = execute_in_sandbox(
            code=code,
            timeout=timeout,
            max_output_lines=max_output_lines if filter_output else 10000
        )

        # Record execution
        execution_record = {
            'code_preview': code[:100] + '...' if len(code) > 100 else code,
            'success': result['success'],
            'output_length': len(result['output']),
            'truncated': result['truncated']
        }
        self.execution_history.append(execution_record)

        return {
            'success': result['success'],
            'output': result['output'],
            'error': result['error'] if result['error'] else None,
            'truncated': result['truncated'],
            'execution_count': len(self.execution_history)
        }

    def get_history(self, last_n: int = 10) -> list[dict]:
        """Get recent execution history."""
        return self.execution_history[-last_n:]

    def clear_history(self) -> dict:
        """Clear execution history."""
        count = len(self.execution_history)
        self.execution_history = []
        return {'cleared': True, 'records_removed': count}

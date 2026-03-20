
# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Run Commands

```bash
# Install dependencies
pip install -e .

# Run MCP server directly
python -m mcp_server.server
```

## Architecture

MCP server with Sequential Thinking and Python code execution based on [Anthropic&#39;s code execution blog](https://www.anthropic.com/engineering/code-execution-with-mcp).

```
mcp_server/
├── server.py              # MCP server main entry point
├── tools/
│   ├── sequential_thinking.py  # Structured problem-solving
│   └── code_executor.py        # Safe Python execution
└── utils/
    └── sandbox.py              # Sandboxed execution environment
```

### MCP Tools

- `sequential_thinking` - Track reasoning steps with branching/revision support
- `execute_python` - Run Python in sandbox (math, json, re, datetime, random available)
- `get_thinking_summary` - Get summary of thinking process
- `clear_thinking` - Reset thinking state
- `get_execution_history` - View recent code executions

### Security

Code execution blocks: file I/O, network, dangerous builtins (eval, exec, open, __import__)

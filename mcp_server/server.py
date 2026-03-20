"""MCP Server with Sequential Thinking and Python Code Execution."""
import asyncio
import json
from mcp.server import Server
from mcp.server.stdio import stdio_server
from mcp.types import Tool, TextContent

from .tools.sequential_thinking import SequentialThinkingTool
from .tools.code_executor import CodeExecutorTool


# Initialize server and tools
server = Server("sequential-python")
thinking_tool = SequentialThinkingTool()
code_executor = CodeExecutorTool()


@server.list_tools()
async def list_tools() -> list[Tool]:
    """List available tools."""
    return [
        Tool(
            name="sequential_thinking",
            description="""A tool for dynamic and reflective problem-solving through structured thinking.

Use this tool to:
- Break down complex problems into manageable steps
- Track your reasoning process
- Revise thoughts as understanding deepens
- Branch into alternative approaches

Parameters:
- thought: Your current reasoning step (required)
- thought_number: Current step number starting from 1 (required)
- total_thoughts: Estimated total steps needed (required)
- next_thought_needed: Set to true if more analysis needed (required)
- is_revision: Set to true if revising a previous thought (optional)
- revises_thought: Which thought number you're revising (optional)
- branch_id: Identifier for alternative thinking path (optional)
- branch_from_thought: Which thought to branch from (optional)
- needs_more_thoughts: Signal if more steps needed than estimated (optional)""",
            inputSchema={
                "type": "object",
                "properties": {
                    "thought": {
                        "type": "string",
                        "description": "Your current thinking step"
                    },
                    "thought_number": {
                        "type": "integer",
                        "description": "Current step number (1-indexed)",
                        "minimum": 1
                    },
                    "total_thoughts": {
                        "type": "integer",
                        "description": "Estimated total steps needed",
                        "minimum": 1
                    },
                    "next_thought_needed": {
                        "type": "boolean",
                        "description": "Whether additional thinking is needed"
                    },
                    "is_revision": {
                        "type": "boolean",
                        "description": "Whether this revises a previous thought",
                        "default": False
                    },
                    "revises_thought": {
                        "type": "integer",
                        "description": "Which thought number is being revised",
                        "minimum": 1
                    },
                    "branch_id": {
                        "type": "string",
                        "description": "Identifier for alternative thinking branch"
                    },
                    "branch_from_thought": {
                        "type": "integer",
                        "description": "Which thought to branch from",
                        "minimum": 1
                    },
                    "needs_more_thoughts": {
                        "type": "boolean",
                        "description": "Signal that more steps are needed",
                        "default": False
                    }
                },
                "required": ["thought", "thought_number", "total_thoughts", "next_thought_needed"]
            }
        ),
        Tool(
            name="execute_python",
            description="""Execute Python code in a secure sandboxed environment.

Safe modules available: math, json, re, datetime, random, itertools, functools, collections

Security restrictions:
- No file system access
- No network access
- No dangerous builtins (eval, exec, open, etc.)
- Timeout enforced

Output is filtered to prevent large data from consuming context (following Anthropic's efficiency recommendations).

Parameters:
- code: Python code to execute (required)
- timeout: Max execution time in seconds, default 30 (optional)
- filter_output: Truncate large outputs, default true (optional)
- max_output_lines: Max lines to return, default 100 (optional)""",
            inputSchema={
                "type": "object",
                "properties": {
                    "code": {
                        "type": "string",
                        "description": "Python code to execute"
                    },
                    "timeout": {
                        "type": "integer",
                        "description": "Maximum execution time in seconds",
                        "default": 30,
                        "minimum": 1,
                        "maximum": 300
                    },
                    "filter_output": {
                        "type": "boolean",
                        "description": "Whether to truncate large outputs",
                        "default": True
                    },
                    "max_output_lines": {
                        "type": "integer",
                        "description": "Maximum number of output lines",
                        "default": 100,
                        "minimum": 1,
                        "maximum": 1000
                    }
                },
                "required": ["code"]
            }
        ),
        Tool(
            name="get_thinking_summary",
            description="Get a summary of the current thinking process including all thoughts and branches.",
            inputSchema={
                "type": "object",
                "properties": {},
                "required": []
            }
        ),
        Tool(
            name="clear_thinking",
            description="Clear all recorded thoughts and start fresh.",
            inputSchema={
                "type": "object",
                "properties": {},
                "required": []
            }
        ),
        Tool(
            name="get_execution_history",
            description="Get recent code execution history.",
            inputSchema={
                "type": "object",
                "properties": {
                    "last_n": {
                        "type": "integer",
                        "description": "Number of recent executions to retrieve",
                        "default": 10,
                        "minimum": 1,
                        "maximum": 100
                    }
                },
                "required": []
            }
        )
    ]


@server.call_tool()
async def call_tool(name: str, arguments: dict) -> list[TextContent]:
    """Handle tool calls."""

    if name == "sequential_thinking":
        result = thinking_tool.add_thought(
            thought=arguments["thought"],
            thought_number=arguments["thought_number"],
            total_thoughts=arguments["total_thoughts"],
            next_thought_needed=arguments["next_thought_needed"],
            is_revision=arguments.get("is_revision", False),
            revises_thought=arguments.get("revises_thought"),
            branch_id=arguments.get("branch_id"),
            branch_from_thought=arguments.get("branch_from_thought"),
            needs_more_thoughts=arguments.get("needs_more_thoughts", False)
        )

    elif name == "execute_python":
        result = code_executor.execute(
            code=arguments["code"],
            timeout=arguments.get("timeout", 30),
            filter_output=arguments.get("filter_output", True),
            max_output_lines=arguments.get("max_output_lines", 100)
        )

    elif name == "get_thinking_summary":
        result = thinking_tool.get_summary()

    elif name == "clear_thinking":
        result = thinking_tool.clear()

    elif name == "get_execution_history":
        result = code_executor.get_history(arguments.get("last_n", 10))

    else:
        result = {"error": f"Unknown tool: {name}"}

    return [TextContent(type="text", text=json.dumps(result, indent=2, ensure_ascii=False))]


async def run():
    """Run the MCP server."""
    async with stdio_server() as (read_stream, write_stream):
        await server.run(
            read_stream,
            write_stream,
            server.create_initialization_options()
        )


def main():
    """Entry point."""
    asyncio.run(run())


if __name__ == "__main__":
    main()

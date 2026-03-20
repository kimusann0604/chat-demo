"""Sequential Thinking Tool for structured problem-solving."""
from dataclasses import dataclass, field
from typing import Optional
from datetime import datetime


@dataclass
class Thought:
    """Represents a single thought in the thinking process."""
    thought_number: int
    content: str
    timestamp: datetime = field(default_factory=datetime.now)
    is_revision: bool = False
    revises_thought: Optional[int] = None
    branch_id: Optional[str] = None
    branch_from_thought: Optional[int] = None


class SequentialThinkingTool:
    """
    Manages sequential thinking process for structured problem-solving.

    Features:
    - Track thoughts in sequence
    - Support branching for alternative approaches
    - Support revisions of previous thoughts
    - Generate summaries of thinking process
    """

    def __init__(self):
        self.thoughts: list[Thought] = []
        self.branches: dict[str, list[Thought]] = {}
        self.current_branch: Optional[str] = None

    def add_thought(
        self,
        thought: str,
        thought_number: int,
        total_thoughts: int,
        next_thought_needed: bool,
        is_revision: bool = False,
        revises_thought: Optional[int] = None,
        branch_id: Optional[str] = None,
        branch_from_thought: Optional[int] = None,
        needs_more_thoughts: bool = False
    ) -> dict:
        """
        Add a thought to the thinking process.

        Args:
            thought: The content of the current thought
            thought_number: Current step number
            total_thoughts: Estimated total steps needed
            next_thought_needed: Whether more thinking is required
            is_revision: Whether this revises a previous thought
            revises_thought: Which thought number is being revised
            branch_id: Identifier for alternative thinking branch
            branch_from_thought: Which thought to branch from
            needs_more_thoughts: Signal that more steps are needed than estimated

        Returns:
            Status dict with thought info and next steps
        """
        new_thought = Thought(
            thought_number=thought_number,
            content=thought,
            is_revision=is_revision,
            revises_thought=revises_thought,
            branch_id=branch_id,
            branch_from_thought=branch_from_thought
        )

        # Handle branching
        if branch_id:
            if branch_id not in self.branches:
                self.branches[branch_id] = []
            self.branches[branch_id].append(new_thought)
            self.current_branch = branch_id
        else:
            self.thoughts.append(new_thought)
            self.current_branch = None

        # Build response
        response = {
            'thought_recorded': True,
            'thought_number': thought_number,
            'total_thoughts': total_thoughts,
            'next_thought_needed': next_thought_needed,
            'thoughts_so_far': len(self.thoughts),
            'branches': list(self.branches.keys()),
            'current_branch': self.current_branch,
        }

        if is_revision:
            response['revision_info'] = {
                'revises_thought': revises_thought,
                'revision_applied': True
            }

        if needs_more_thoughts:
            response['note'] = 'Expanded scope: more thoughts needed than originally estimated'

        if not next_thought_needed:
            response['summary'] = self.get_summary()

        return response

    def get_summary(self) -> dict:
        """Generate a summary of the thinking process."""
        main_thoughts = [
            {
                'number': t.thought_number,
                'content': t.content[:200] + '...' if len(t.content) > 200 else t.content,
                'is_revision': t.is_revision
            }
            for t in self.thoughts
        ]

        branch_summaries = {}
        for branch_id, branch_thoughts in self.branches.items():
            branch_summaries[branch_id] = [
                {
                    'number': t.thought_number,
                    'content': t.content[:200] + '...' if len(t.content) > 200 else t.content
                }
                for t in branch_thoughts
            ]

        return {
            'total_thoughts': len(self.thoughts),
            'total_branches': len(self.branches),
            'revisions_count': sum(1 for t in self.thoughts if t.is_revision),
            'main_thread': main_thoughts,
            'branches': branch_summaries
        }

    def get_thought(self, thought_number: int) -> Optional[dict]:
        """Retrieve a specific thought by number."""
        for t in self.thoughts:
            if t.thought_number == thought_number:
                return {
                    'thought_number': t.thought_number,
                    'content': t.content,
                    'timestamp': t.timestamp.isoformat(),
                    'is_revision': t.is_revision,
                    'revises_thought': t.revises_thought
                }
        return None

    def clear(self) -> dict:
        """Clear all thoughts and start fresh."""
        count = len(self.thoughts)
        branch_count = len(self.branches)
        self.thoughts = []
        self.branches = {}
        self.current_branch = None
        return {
            'cleared': True,
            'thoughts_removed': count,
            'branches_removed': branch_count
        }

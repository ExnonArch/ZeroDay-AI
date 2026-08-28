# ==============================================================================
# PART 1: ADVANCED STATIC ANALYSIS ENGINE & LLM CLIENT INFRASTRUCTURE
# File: backend/agent.py
# ==============================================================================

import ast
import json
import logging
import os
import re
import time
from typing import Any, Dict, List
from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.cloud import storage

# Force load environment variables
load_dotenv(override=True)

# Configure structured logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger("ZeroDayAgent")


class RegexSecurityScanner:
    """Polyglot pattern scanner for non-Python files (JS, PHP, C, Go, SQL)
    and deep secret detection.
    """

    SECRET_PATTERNS = {
        "Generic API Key": r"(?i)(api[_-]?key|secret[_-]?key|auth[_-]?token)\s*[:=]\s*['\"]([a-zA-Z0-9_\-]{16,})['\"]",
        "AWS Access Key": r"AKIA[0-9A-Z]{16}",
        "Private Key Header": r"-----BEGIN (RSA|EC|PGP|OPENSSH) PRIVATE KEY-----",
        "Slack Token": r"xox[baprs]-[0-9a-zA-Z]{10,48}",
        "Hardcoded Password": r"(?i)(password|passwd|pwd)\s*[:=]\s*['\"]([^'\"]{4,})['\"]",
    }

    VULN_PATTERNS = {
        "SQL Injection Vector": r"(?i)(SELECT|INSERT|UPDATE|DELETE|DROP)\s+.*?\s*\+\s*['\"]?\$?\w+|f[\"'].*?SELECT.*?\{",
        "Command Injection": r"(?i)(system|exec|shell_exec|eval|passthru|popen)\s*\(\s*[\"\'].*?\$",
        "Path Traversal": r"(?i)\.\./\.\./|\.\.\\\.\.\\|include\s*\(\s*\$|require\s*\(\s*\$",
        "Insecure Deserialization": r"(?i)(unserialize|pickle\.loads|yaml\.load)\s*\(",
        "Hardcoded Secret": r"(?i)(jwt_secret|api_secret)\s*=\s*['\"][^'\"]+['\"]",
    }

    @classmethod
    def scan_content(cls, content: str) -> List[Dict[str, Any]]:
        findings = []
        lines = content.splitlines()

        for line_num, line in enumerate(lines, 1):
            # Scan Secrets
            for key_type, pattern in cls.SECRET_PATTERNS.items():
                if re.search(pattern, line):
                    findings.append(
                        {
                            "line": line_num,
                            "type": "Hardcoded Secret",
                            "severity": "HIGH",
                            "detail": f"Potential {key_type} exposed in code.",
                            "code_snippet": line.strip(),
                        }
                    )

            # Scan Generic Vulnerabilities
            for vuln_type, pattern in cls.VULN_PATTERNS.items():
                if re.search(pattern, line):
                    findings.append(
                        {
                            "line": line_num,
                            "type": vuln_type,
                            "severity": "CRITICAL",
                            "detail": f"Matched risk signature: {pattern}",
                            "code_snippet": line.strip(),
                        }
                    )

        return findings


class AdvancedASTSecurityVisitor(ast.NodeVisitor):
    """Deep Python AST analyzer detecting execution sinks, SQLi, weak crypto,
    and bad practices.
    """

    DANGEROUS_SINKS = {
        "eval": ("CRITICAL", "Dynamic Code Execution"),
        "exec": ("CRITICAL", "Dynamic Code Execution"),
        "os.system": ("CRITICAL", "OS Command Injection"),
        "os.popen": ("HIGH", "OS Command Injection"),
        "subprocess.Popen": ("HIGH", "Subprocess Execution"),
        "subprocess.run": ("HIGH", "Subprocess Execution"),
        "subprocess.call": ("HIGH", "Subprocess Execution"),
        "pickle.loads": ("CRITICAL", "Unsafe Deserialization"),
        "yaml.unsafe_load": ("CRITICAL", "Unsafe YAML Deserialization"),
        "marshal.loads": ("HIGH", "Unsafe Deserialization"),
    }

    WEAK_CRYPTO = ["md5", "sha1", "DES", "RC4"]

    def __init__(self):
        self.findings: List[Dict[str, Any]] = []

    def visit_Call(self, node: ast.Call):
        func_name = self._get_func_name(node.func)

        # 1. Check Execution Sinks
        if func_name in self.DANGEROUS_SINKS:
            severity, category = self.DANGEROUS_SINKS[func_name]
            self.findings.append(
                {
                    "line": getattr(node, "lineno", 0),
                    "type": category,
                    "severity": severity,
                    "target": func_name,
                    "detail": f"Execution sink `{func_name}` invoked directly.",
                }
            )

        # 2. Check Weak Cryptography Functions
        if any(weak in func_name.lower() for weak in self.WEAK_CRYPTO):
            self.findings.append(
                {
                    "line": getattr(node, "lineno", 0),
                    "type": "Weak Cryptography",
                    "severity": "MEDIUM",
                    "target": func_name,
                    "detail": f"Weak or broken cryptographic algorithm used: `{func_name}`.",
                }
            )

        # 3. Check Potential SQL Injection in raw DB calls
        if func_name.endswith(".execute") or func_name.endswith(
            ".executemany"
        ):
            if node.args and isinstance(
                node.args[0], (ast.BinOp, ast.JoinedStr)
            ):
                self.findings.append(
                    {
                        "line": getattr(node, "lineno", 0),
                        "type": "SQL Injection Vector",
                        "severity": "CRITICAL",
                        "target": func_name,
                        "detail": "SQL query built via string formatting/concatenation instead of parameterized bindings.",
                    }
                )

        self.generic_visit(node)

    def _get_func_name(self, node: ast.AST) -> str:
        if isinstance(node, ast.Name):
            return node.id
        elif isinstance(node, ast.Attribute):
            val = self._get_func_name(node.value)
            return f"{val}.{node.attr}" if val else node.attr
        return ""

class LLMClientHandler:
    """Google Gemini API client handler with automatic retries."""

    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")

        if not self.api_key:
            raise ValueError(
                "No GEMINI_API_KEY found! Please set GEMINI_API_KEY in your backend/.env file."
            )

        logger.info("Initializing ZeroDay Core with Google Gemini Engine...")
        
        # Isolate Gemini from Firebase credentials
        gac = os.environ.pop("GOOGLE_APPLICATION_CREDENTIALS", None)
        try:
            self.client = genai.Client(api_key=self.api_key)
        finally:
            if gac:
                os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = gac

        self.default_model = "gemini-3.6-flash"
    def generate(
        self,
        prompt: str,
        system_prompt: str = "You are ZeroDay AI, an elite security auditor.",
        temperature: float = 0.2,
        max_retries: int = 3,
    ) -> str:
        for attempt in range(max_retries):
            try:
                config = types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    temperature=temperature,
                )
                response = self.client.models.generate_content(
                    model=self.default_model,
                    contents=prompt,
                    config=config,
                )
                return response.text or ""
            except Exception as e:
                logger.warning(
                    f"Gemini API Attempt {attempt + 1} failed: {str(e)}"
                )
                if attempt < max_retries - 1:
                    time.sleep(2 * (attempt + 1))
                else:
                    return f"**LLM Generation Error:** {str(e)}"
        return "**Error:** Maximum API retries exceeded."


# ==============================================================================
# PART 2: AUTONOMOUS AGENT CORE, PATCH ENGINE, & WORKSPACE SCANNER
# File: backend/agent.py
# ==============================================================================


class ZeroDayAgent:
    """Autonomous Enterprise Code Security & Auto-Patch Agent."""

    def __init__(self):
        self.llm = LLMClientHandler()

    def parse_static_findings(self, target: str) -> List[Dict[str, Any]]:
        """Combines AST and Regex pattern matching for file paths or raw code snippets."""
        findings = []

        if os.path.exists(target):
            try:
                with open(target, "r", encoding="utf-8", errors="ignore") as f:
                    content = f.read()
                is_python = target.endswith(".py")
            except Exception as e:
                logger.error(f"Error reading file {target}: {e}")
                return []
        else:
            content = target
            is_python = True

        try:
            # 1. Regex Polyglot Scan
            findings.extend(RegexSecurityScanner.scan_content(content))

            # 2. Python AST Scan
            if is_python:
                try:
                    tree = ast.parse(content)
                    visitor = AdvancedASTSecurityVisitor()
                    visitor.visit(tree)
                    findings.extend(visitor.findings)
                except SyntaxError:
                    pass
        except Exception as e:
            logger.error(f"Error conducting static analysis: {e}")

        return findings

    def audit_file(self, filepath: str) -> str:
        """Executes a full defensive code review and quality assessment for CLI output."""
        if not os.path.exists(filepath):
            return f"**Error:** File `{filepath}` not found."

        with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
            code_content = f.read()

        static_findings = self.parse_static_findings(filepath)
        findings_json = (
            json.dumps(static_findings, indent=2)
            if static_findings
            else "No static AST/Regex violations detected."
        )

        audit_prompt = f"""
TARGET FILE: {filepath}

STATIC ANALYSIS FINDINGS (AST & REGEX ENGINE):
{findings_json}

SOURCE CODE TO REVIEW:
{code_content}

Perform a comprehensive defensive code review and quality assessment. Provide your analysis in structured Markdown using these exact sections:

## 1. Executive Summary & Safety Assessment
- Overall Safety Rating (CRITICAL / HIGH / MEDIUM / LOW / SECURE)
- Relevant OWASP / CWE Quality and Secure Coding Guidelines
- Overview of Potential Logic Bugs, Missing Error Handling, or Quality Risks

## 2. Static Analysis Validation
- Validate or clarify findings flagged by the static analyzer.

## 3. Refactored Secure Implementation
- Provide a complete, drop-in replacement code block.
- Do NOT truncate code. Implement proper input validation, error handling, and secure environment practices.

## 4. Remediation & Improvement Details
- Explain how the refactored code improves stability, safety, and maintainability.
"""
        sys_prompt = "You are ZeroDay AI, a defensive software quality engineer and secure coding consultant."
        return self.llm.generate(audit_prompt, system_prompt=sys_prompt)
    def audit_file_json(self, filepath: str) -> Dict[str, Any]:
        """Provides a structured JSON audit payload for frontend/UI consumption."""
        if not os.path.exists(filepath):
            return {"error": f"File {filepath} not found."}

        static_findings = self.parse_static_findings(filepath)
        markdown_report = self.audit_file(filepath)

        score = 100
        for item in static_findings:
            sev = item.get("severity", "LOW")
            if sev == "CRITICAL":
                score -= 35
            elif sev == "HIGH":
                score -= 20
            elif sev == "MEDIUM":
                score -= 10
        score = max(0, score)

        return {
            "filepath": filepath,
            "security_score": score,
            "static_findings_count": len(static_findings),
            "static_findings": static_findings,
            "full_report": markdown_report,
        }

    def create_patch_file(
        self, filepath: str, patched_code: str, bucket_name: str = "zeroday-patches"
    ) -> str:
        """Uploads the generated patch directly to a Google Cloud Storage bucket."""
        try:
            storage_client = storage.Client()
            bucket = storage_client.bucket(bucket_name)
            blob_name = f"patches/{os.path.basename(filepath)}.patched"
            blob = bucket.blob(blob_name)
            blob.upload_from_string(patched_code, content_type="text/plain")
            return f"Successfully uploaded patch to GCS: `gs://{bucket_name}/{blob_name}`"
        except Exception as e:
            return f"Failed to upload patch to GCS: {str(e)}"

    def scan_directory(self, dir_path: str) -> Dict[str, Any]:
        """Recursively scans an entire workspace directory for security flaws."""
        if not os.path.exists(dir_path):
            return {"error": f"Directory {dir_path} does not exist."}

        results = []
        supported_extensions = {
            ".py",
            ".js",
            ".ts",
            ".php",
            ".html",
            ".sql",
            ".env",
            ".json",
        }

        for root, _, files in os.walk(dir_path):
            if any(
                ignored in root
                for ignored in [".git", "venv", "node_modules", "__pycache__"]
            ):
                continue
            for file in files:
                ext = os.path.splitext(file)[1]
                if ext in supported_extensions:
                    full_path = os.path.join(root, file)
                    findings = self.parse_static_findings(full_path)
                    if findings:
                        results.append(
                            {
                                "filepath": full_path,
                                "violations": len(findings),
                                "details": findings,
                            }
                        )

        return {
            "scanned_directory": dir_path,
            "vulnerable_files_count": len(results),
            "vulnerabilities": results,
        }

    def query(self, prompt: str) -> str:
        """General security architecture Q&A and concept consulting."""
        full_prompt = (
            f"You are ZeroDay AI Security Assistant. Answer clearly and precisely: {prompt}"
        )
        return self.llm.generate(
            full_prompt,
            system_prompt="You are ZeroDay AI, an authoritative cyber security assistant.",
        )


# ==============================================================================
# CLI Quick Test Execution
# ==============================================================================
if __name__ == "__main__":
    agent = ZeroDayAgent()
    print("ZeroDay AI Advanced Agent Module Loaded Successfully.")
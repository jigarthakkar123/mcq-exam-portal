from typing import TypedDict


class SubjectInfo(TypedDict):
    name: str
    category: str
    description: str
    topics: list[str]


SUBJECTS: list[SubjectInfo] = [
    {
        "name": "C",
        "category": "Programming",
        "description": "Pointers, memory management, preprocessor directives, structs, and standard library fundamentals.",
        "topics": ["Pointers & Arrays", "Memory Allocation", "Structs & Unions", "Preprocessor & Bitwise"],
    },
    {
        "name": "C++",
        "category": "Programming",
        "description": "Object-oriented design, templates, STL containers, RAII, and modern C++ semantics.",
        "topics": ["OOP & Virtual Tables", "STL & Iterators", "Smart Pointers", "Templates & Move Semantics"],
    },
    {
        "name": "Java",
        "category": "Programming",
        "description": "JVM internals, collections, concurrency, streams, exception handling, and OOP principles.",
        "topics": ["JVM & Memory Model", "Collections Framework", "Multithreading", "Streams & Lambdas"],
    },
    {
        "name": "Python",
        "category": "Programming",
        "description": "Data structures, decorators, generators, async I/O, OOP, and Pythonic standard library patterns.",
        "topics": ["Data Model & Comprehensions", "Decorators & Generators", "Concurrency & Asyncio", "OOP & Typing"],
    },
    {
        "name": "PHP",
        "category": "Programming",
        "description": "Server-side scripting, traits, namespaces, PDO database access, sessions, and modern PHP 8 features.",
        "topics": ["PHP 8 Syntax & Types", "Namespaces & Traits", "PDO & Security", "Sessions & Superglobals"],
    },
    {
        "name": ".NET",
        "category": "Programming",
        "description": "CLR execution, C# language features, LINQ, async/await, dependency injection, and ASP.NET Core.",
        "topics": ["CLR & Garbage Collection", "LINQ & Generics", "Async/Await & Tasks", "ASP.NET Core DI"],
    },
    {
        "name": "Software Testing",
        "category": "Quality Assurance",
        "description": "SDLC vs STLC, test levels, black-box/white-box techniques, defect lifecycle, and test metrics.",
        "topics": ["STLC & Test Levels", "Equivalence & Boundary", "Defect Lifecycle", "Test Metrics & Coverage"],
    },
    {
        "name": "Manual Testing",
        "category": "Quality Assurance",
        "description": "Test case design, exploratory testing, regression suites, bug reporting, and UAT execution.",
        "topics": ["Test Case Design", "Exploratory & Ad-Hoc", "Smoke vs Sanity", "Bug Triage & Severity"],
    },
    {
        "name": "Automation Testing with Java",
        "category": "Quality Assurance",
        "description": "Selenium WebDriver, TestNG, Page Object Model, waits, Maven builds, and CI test execution.",
        "topics": ["Selenium WebDriver", "TestNG Annotations", "Page Object Model", "Explicit & Fluent Waits"],
    },
    {
        "name": "Automation Testing with Python",
        "category": "Quality Assurance",
        "description": "Pytest fixtures, Playwright/Selenium bindings, parametrization, mocking, and test reporting.",
        "topics": ["Pytest Fixtures & Marks", "Playwright & Selenium", "Mocking & Monkeypatch", "Parametrized Suites"],
    },
    {
        "name": "Graphic Designing",
        "category": "Design & Creative",
        "description": "Color theory, typography, grid systems, raster vs vector graphics, print prepress, and visual hierarchy.",
        "topics": ["Color Models (RGB/CMYK)", "Typography & Kerning", "Vector vs Raster", "Layout & Hierarchy"],
    },
    {
        "name": "Hardware",
        "category": "Systems & Infrastructure",
        "description": "CPU architecture, memory hierarchy, storage interfaces, motherboards, buses, and diagnostics.",
        "topics": ["CPU & Cache Hierarchy", "RAM & Storage (NVMe)", "Motherboard & BIOS/UEFI", "Power & Peripherals"],
    },
    {
        "name": "Networking",
        "category": "Systems & Infrastructure",
        "description": "OSI/TCP-IP models, IPv4/IPv6 subnetting, routing protocols, DNS, DHCP, and transport layers.",
        "topics": ["OSI & TCP/IP Layers", "Subnetting & CIDR", "DNS, DHCP & HTTP", "Routing & Switching"],
    },
    {
        "name": "Cyber Security",
        "category": "Security & Cloud",
        "description": "OWASP Top 10, cryptography, authentication, network defense, threat modeling, and incident response.",
        "topics": ["OWASP Top 10", "Symmetric & Asymmetric Crypto", "IAM & Zero Trust", "Network & App Defense"],
    },
    {
        "name": "Cloud Computing",
        "category": "Security & Cloud",
        "description": "IaaS/PaaS/SaaS models, containers, serverless, auto-scaling, IAM, and distributed storage.",
        "topics": ["Service & Deployment Models", "Containers & Kubernetes", "Serverless & Scaling", "Cloud IAM & Storage"],
    },
]

SUBJECT_NAMES: set[str] = {item["name"] for item in SUBJECTS}

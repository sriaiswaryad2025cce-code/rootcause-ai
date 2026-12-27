flowchart TD
    A[React Frontend] --> B[Axios API Client]
    B --> C[Express Backend]
    C --> D[JWT Authentication]
    C --> E[Log Upload Service]
    E --> F[Log Parser]
    C --> G[MongoDB Atlas]
    F --> H[AI Investigation Service]
    H --> I[Groq API]
    H --> G
    G --> C
    C --> B
    B --> A 
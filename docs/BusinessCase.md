# Business Case: Al-Marji (Smart Shariah Installation)

## 1. Problem Statement
Manual Shariah compliance and legal research are time-consuming, expensive, and prone to human error. Current solutions often lack direct verifiability and require manual updates to knowledge bases.

## 2. Solution: Al-Marji Deep Crawler
A RAG-based AI system that provides page-level verifiable citations, automated crawling of official regulatory bodies (BNM, SC), and a robust audit trail.

## 3. Cost Analysis (Transparency)

### Infrastructure Costs (Monthly)
| Component | Provider | Estimated Cost | Notes |
|-----------|----------|----------------|-------|
| AI Model | Gemini 2.0 Flash | $0.00 / $10.00 | Free tier available; Pro for high volume |
| Hosting | Vercel | $0.00 | Pro plan ($20) if high traffic |
| Storage | IndexedDB/Local | $0.00 | Zero server storage cost (Client-side) |
| **Total** | | **$0 - $30** | Extremely low overhead |

### Unit Cost (Cost per Query)
- **Model**: Gemini 2.0 Flash
- **Input Tokens**: ~2,000 (Prompt + Context) → $0.0002
- **Output Tokens**: ~500 (Answer + JSON) → $0.0003
- **Total Cost per Query**: **$0.0005 (RM 0.002)**
- *Traditional research cost*: RM 50.00 - RM 200.00/hour.

## 4. Business Model & Revenue Streams

### Tiers
1. **Community (Free)**: Limited queries, standard BNM/SC knowledge base.
2. **Professional (RM 99/mo)**: Unlimited queries, private document uploads, direct support.
3. **Enterprise (Custom)**: API integration, local server deployment, custom Shariah standard training.

### Margin Explanation
With a unit cost of RM 0.002 per query, a Professional user making 1,000 queries per month costs the system only **RM 2.00**, resulting in a **98% gross margin**.

## 5. Scalability & Maintenance
- **Automation**: Scheduled scrapers reduce manual labor for database updates.
- **Verification**: Built-in PDF viewer reduces trust barriers for institutional users.
- **Web3 integration**: (Optional) Use of cryptographic hashing for PDF integrity to ensure "Chain of Trust" without high-gas blockchain requirements.

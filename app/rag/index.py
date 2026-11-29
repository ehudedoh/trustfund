"""Index TF-IDF. Il classe les passages sans appel réseau."""

import math
import re

from app.core.text import fold
from app.rag.chunk import Passage

_STOP = {
    "au", "aux", "avec", "ce", "ces", "cet", "cette", "dans", "de", "des", "du",
    "elle", "en", "et", "est", "eu", "il", "ils", "je", "la", "le", "les", "leur",
    "lui", "ma", "mais", "me", "mes", "mon", "ne", "nos", "notre", "nous", "on",
    "ou", "par", "pas", "plus", "pour", "qu", "que", "qui", "sa", "se", "ses",
    "son", "sur", "ta", "te", "tes", "ton", "tu", "un", "une", "vos", "votre",
    "vous", "y", "d", "l", "n", "s", "c", "j", "m", "t", "qu", "au", "dont",
    "comme", "si", "ou", "car", "donc", "or", "ni", "etre", "etre", "a", "ont",
    "fait", "faites", "etre", "ete", "sont", "suis", "es", "sommes", "etes",
    "cette", "cela", "ca", "entre", "vers", "chez", "sans", "sous", "tres",
}


# Équivalences français-anglais pour la recherche documentaire Solana.
_SOLANA_QUERY_EXPANSIONS = {
    "compte": ["account", "accounts"],
    "comptes": ["account", "accounts"],
    "proprietaire": ["owner", "ownership"],
    "propriete": ["ownership", "owner"],
    "portefeuille": ["wallet"],
    "portefeuilles": ["wallet", "wallets"],
    "programme": ["program"],
    "programmes": ["program", "programs"],
    "donnee": ["data"],
    "donnees": ["data"],
    "solde": ["balance"],
    "instruction": ["instruction"],
    "instructions": ["instruction"],
    "transaction": ["transaction"],
    "transactions": ["transaction"],
}



def tokens(text: str) -> list[str]:
    words = re.findall(r"[a-z0-9]{3,}", fold(text))
    return [word for word in words if word not in _STOP]


class TfidfIndex:
    def __init__(self, passages: list[Passage]) -> None:
        self.passages = passages
        self._docs = [tokens(item.text + " " + item.section) for item in passages]
        self._df: dict[str, int] = {}
        for doc in self._docs:
            for term in set(doc):
                self._df[term] = self._df.get(term, 0) + 1
        self._n = max(1, len(passages))
        self._avg = sum(len(doc) for doc in self._docs) / self._n

    def search(
        self,
        query: str,
        limit: int = 4,
        allowed_ids: set[str] | None = None,
    ) -> list[tuple[Passage, float]]:
        query_terms = tokens(query)

        # Expansion bilingue pour retrouver les documents techniques Solana.
        expanded_terms = list(query_terms)

        for term in query_terms:
            expanded_terms.extend(_SOLANA_QUERY_EXPANSIONS.get(term, []))

        query_terms = list(dict.fromkeys(expanded_terms))
        
        if not query_terms or not self.passages:
            return []
        if allowed_ids is not None and not allowed_ids:
            return []
        ranked: list[tuple[Passage, float]] = []
        for passage, doc in zip(self.passages, self._docs):
            if allowed_ids is not None and passage.id not in allowed_ids:
                continue
            score = self._score(query_terms, doc)
            if score > 0:
                ranked.append((passage, score))
        ranked.sort(key=lambda item: item[1], reverse=True)
        if not ranked:
            return []
        best = ranked[0][1]
        kept = [item for item in ranked if item[1] >= best * 0.42][:limit]
        return kept

    def _score(self, query_terms: list[str], doc: list[str]) -> float:
        if not doc:
            return 0.0
        counts: dict[str, int] = {}
        for term in doc:
            counts[term] = counts.get(term, 0) + 1
        score = 0.0
        k1 = 1.4
        b = 0.72
        norm = k1 * (1 - b + b * len(doc) / self._avg)
        for term in query_terms:
            tf = counts.get(term, 0)
            if not tf:
                continue
            idf = math.log(1 + (self._n - self._df.get(term, 0) + 0.5) / (self._df.get(term, 0) + 0.5))
            score += idf * (tf * (k1 + 1)) / (tf + norm)
        return score

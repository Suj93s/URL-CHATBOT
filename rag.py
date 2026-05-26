import requests

from bs4 import BeautifulSoup

from langchain_text_splitters import RecursiveCharacterTextSplitter

from langchain_huggingface import HuggingFaceEmbeddings

from langchain_community.vectorstores import FAISS

from langchain_community.llms import Ollama


# Embedding model
embedding_model = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)

# Local LLM
llm = Ollama(model="llama3")


# Scrape website
def scrape_website(url):

    response = requests.get(url)

    soup = BeautifulSoup(
        response.text,
        "html.parser"
    )

    text = soup.get_text()

    return text


# Split text
def split_text(text):

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50
    )

    chunks = splitter.split_text(text)

    return chunks


# Create vector database
def create_vector_store(chunks):

    db = FAISS.from_texts(
        chunks,
        embedding_model
    )

    db.save_local("faiss_index")


# Load vector database
def load_vector_store():

    db = FAISS.load_local(
        "faiss_index",
        embedding_model,
        allow_dangerous_deserialization=True
    )

    return db


# Ask question
def ask_question(question):

    db = load_vector_store()

    docs = db.similarity_search(
        question,
        k=3
    )

    context = "\n".join(
        [doc.page_content for doc in docs]
    )

    prompt = f"""
You are a helpful AI assistant.

Answer ONLY using the website context below.

Context:
{context}

Question:
{question}
"""

    response = llm.invoke(prompt)

    return response
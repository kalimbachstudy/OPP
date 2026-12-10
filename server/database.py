import psycopg2
from psycopg2.extras import RealDictCursor

def get_db():
    conn = psycopg2.connect(
        dbname="opp_bd", user="postgres",
        password="", host="localhost", port="5432"
    )
    conn.cursor_factory = RealDictCursor
    return conn
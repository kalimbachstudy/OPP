import psycopg2

def get_connection():
    return psycopg2.connect(
        dbname="opp_bd",
        user="postgres",
        host="localhost",
        port="5432"
    )
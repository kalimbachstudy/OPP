import psycopg2

conn = psycopg2.connect(dbname="opp_bd", user="postgres", password="", host="localhost", port="5432")
conn.autocommit = True
cur = conn.cursor()

sql_queries = """
ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(100);
"""

cur.execute(sql_queries)
print("База обновлена: колонка email добавлена.")

cur.close()
conn.close()
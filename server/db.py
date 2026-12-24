import os
import pymysql

def get_connection():
    return pymysql.connect(
        host="localhost",
        user="root",
        password=os.environ.get("MYSQL_PASSWORD", ""),
        database="opp_bd",
        port=3306,
        cursorclass=pymysql.cursors.DictCursor
    )

def main():
    conn = get_connection()
    conn.autocommit(True)
    
    base_dir = os.path.dirname(os.path.abspath(__file__))
    sql_file_path = os.path.join(base_dir, "request.sql")
    
    try:
        with conn.cursor() as cur:
            print("Подключение к БД успешно...\n")
            
            if not os.path.exists(sql_file_path):
                print(f"[FAIL] Файл не найден: {sql_file_path}")
                return

            with open(sql_file_path, "r", encoding="utf-8") as f:
                sql_content = f.read()

            queries = [q.strip() for q in sql_content.split(';') if q.strip()]

            for i, query in enumerate(queries, 1):
                if query.startswith('--'): 
                    continue
                    
                cur.execute(query)
                
                if cur.description:
                    rows = cur.fetchall()
                    print(f"--- Результат запроса №{i} ---")
                    if not rows:
                        print("(Пусто)")
                    for row in rows:
                        print(row)
                    print()
                else:
                    print(f"[OK] Запрос №{i} выполнен без возврата данных.")

            print("Все запросы успешно выполнены!")

    except Exception as e:
        print(f"[FAIL] Ошибка при выполнении запросов: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    main()
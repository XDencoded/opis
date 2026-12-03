# Departments

```
Get departments
Create department
Update department
Delete department
Get workers
Create worker
Update worker
Delete worker

```
# Categories

```
Get categories
Create category
Update category
Delete category

```
# Products (справочник названий товаров)

```
Get products (с категорией и количеством единиц)
Create product (name + categoryId, уникально в паре name+categoryId)
Update product
Delete product (удаляются и все его единицы)

```
# Items (единицы оборудования)

```
Get items (Product + Category + Worker + Responsible)
Create item: productId ИЛИ productName + categoryId (продукт создастся сам);
  sku, comment, workerId (у кого), responsibleId (кто ответственный), isOff
Create many: POST /api/items/bulk — { productName, categoryId, quantity } —
  создаёт N одинаковых единиц; при quantity > 1 sku не проставляется
Update item (sku, comment, workerId, responsibleId, isOff)
Delete item
Дубликаты: (product + worker) и sku (если указан) — уникальны, ошибка 400

```
# Post

```
Get posts
Create post
Update post
Delete post (workers keep existing, postId becomes null)

```
# Variables (env)

```
NODE_ENV
DATABASE_URL (postgresql)

```

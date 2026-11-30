const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function getAllProducts(request, response) {
  const mode = request.query.mode || "";
  // checking if we are on the admin products page because we don't want to do filtering on admin products page in this mode
  if (mode === "admin") {
    try {
      const adminProducts = await prisma.product.findMany({});
      return response.json(adminProducts);
    } catch (error) {
      return response.status(500).json({ error: "Error fetching products" });
    }
  } else {
    const dividerLocation = request.url.indexOf("?");
    let filterObj = {};
    let sortObj = {};
    let sortByValue = "defaultSort";

    // getting current page
    const page = Number(request.query.page) ? Number(request.query.page) : 1;

    if (dividerLocation !== -1) {
      const queryArray = request.url
        .substring(dividerLocation + 1, request.url.length)
        .split("&");

      let filterType;
      let filterArray = [];

      for (let i = 0; i < queryArray.length; i++) {
        // checking whether it is filter mode or price filter
        if (
          queryArray[i].indexOf("filters") !== -1 &&
          queryArray[i].indexOf("price") !== -1
        ) {
          // getting "price" in query params
          filterType = queryArray[i].substring(
            queryArray[i].indexOf("[") + 1,
            queryArray[i].indexOf("]")
          );

          // getting "lte" or "gte" in query params
          const filterOperator = queryArray[i].substring(
            queryArray[i].indexOf("$") + 1,
            queryArray[i].indexOf("=") - 1
          );

          // getting value of filter
          const filterValue = Number(
            queryArray[i].substring(
              queryArray[i].indexOf("=") + 1,
              queryArray[i].length
            )
          );

          filterArray.push({ filterType, filterOperator, filterValue });
        }

        // checking whether it is filter mode and rating filter
        if (
          queryArray[i].indexOf("filters") !== -1 &&
          queryArray[i].indexOf("rating") !== -1
        ) {
          // getting "rating" in query params
          filterType = queryArray[i].substring(
            queryArray[i].indexOf("[") + 1,
            queryArray[i].indexOf("]")
          );

          // getting "lte" or "gte" in query params
          const filterOperator = queryArray[i].substring(
            queryArray[i].indexOf("$") + 1,
            queryArray[i].indexOf("=") - 1
          );

          // getting value of filter
          const filterValue = Number(
            queryArray[i].substring(
              queryArray[i].indexOf("=") + 1,
              queryArray[i].length
            )
          );

          filterArray.push({ filterType, filterOperator, filterValue });
        }

        // checking whether it is filter mode and category filter
        if (
          queryArray[i].indexOf("filters") !== -1 &&
          queryArray[i].indexOf("category") !== -1
        ) {
          // getting "category" in query params
          filterType = queryArray[i].substring(
            queryArray[i].indexOf("[") + 1,
            queryArray[i].indexOf("]")
          );

          // getting "equals" in query params
          const filterOperator = queryArray[i].substring(
            queryArray[i].indexOf("$") + 1,
            queryArray[i].indexOf("=") - 1
          );

          // getting value of filter
          const filterValue = queryArray[i].substring(
            queryArray[i].indexOf("=") + 1,
            queryArray[i].length
          );

          filterArray.push({ filterType, filterOperator, filterValue });
        }

        // checking whether it is filter mode and inStock filter
        if (
          queryArray[i].indexOf("filters") !== -1 &&
          queryArray[i].indexOf("inStock") !== -1
        ) {
          // getting "inStock" in query params
          filterType = queryArray[i].substring(
            queryArray[i].indexOf("[") + 1,
            queryArray[i].indexOf("]")
          );

          // getting "equals" in query params
          const filterOperator = queryArray[i].substring(
            queryArray[i].indexOf("$") + 1,
            queryArray[i].indexOf("=") - 1
          );

          // getting value of filter
          const filterValue = Number(
            queryArray[i].substring(
              queryArray[i].indexOf("=") + 1,
              queryArray[i].length
            )
          );

          filterArray.push({ filterType, filterOperator, filterValue });
        }

        // checking whether it is filter mode and outOfStock filter
        if (
          queryArray[i].indexOf("filters") !== -1 &&
          queryArray[i].indexOf("outOfStock") !== -1
        ) {
          // getting "outOfStock" in query params
          filterType = queryArray[i].substring(
            queryArray[i].indexOf("[") + 1,
            queryArray[i].indexOf("]")
          );

          // getting "equals" in query params
          const filterOperator = queryArray[i].substring(
            queryArray[i].indexOf("$") + 1,
            queryArray[i].indexOf("=") - 1
          );

          // getting value of filter
          const filterValue = Number(
            queryArray[i].substring(
              queryArray[i].indexOf("=") + 1,
              queryArray[i].length
            )
          );

          filterArray.push({ filterType, filterOperator, filterValue });
        }

        // checking whether it is sort mode
        if (queryArray[i].indexOf("sort") !== -1) {
          sortByValue = queryArray[i].substring(
            queryArray[i].indexOf("=") + 1,
            queryArray[i].length
          );
        }
      }

      let whereClause = {};

      for (let item of filterArray) {
        if (item.filterType === "category") {
          whereClause.category = {
            name: {
              equals: item.filterValue,
            },
          };
        } else if (item.filterType === "inStock" && item.filterValue === 1) {
          whereClause.inStock = {
            gt: 0,
          };
        } else if (item.filterType === "outOfStock" && item.filterValue === 1) {
          whereClause.inStock = {
            equals: 0,
          };
        } else {
          whereClause[item.filterType] = {
            [item.filterOperator]: item.filterValue,
          };
        }
      }

      filterObj = whereClause;
    }

    switch (sortByValue) {
      case "defaultSort":
        sortObj = {};
        break;
      case "titleAsc":
        sortObj = { title: "asc" };
        break;
      case "titleDesc":
        sortObj = { title: "desc" };
        break;
      case "lowPrice":
        sortObj = { price: "asc" };
        break;
      case "highPrice":
        sortObj = { price: "desc" };
        break;
      default:
        sortObj = {};
    }

    let products;

    if (Object.keys(filterObj).length === 0) {
      products = await prisma.product.findMany({
        skip: (page - 1) * 10,
        take: 12,
        include: {
          category: {
            select: {
              name: true,
            },
          },
        },
        orderBy: sortObj,
      });
    } else {
      products = await prisma.product.findMany({
        skip: (page - 1) * 10,
        take: 12,
        include: {
          category: {
            select: {
              name: true,
            },
          },
        },
        where: filterObj,
        orderBy: sortObj,
      });
    }

    return response.json(products);
  }
}

async function getAllProductsOld(request, response) {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: {
          select: {
            name: true,
          },
        },
      },
    });
    response.status(200).json(products);
  } catch (error) {
    console.log(error);
  }
}

async function createProduct(request, response) {
  try {
    const {
      slug,
      title,
      mainImage,
      price,
      description,
      manufacturer,
      categoryId,
      inStock,
    } = request.body;

    const product = await prisma.product.create({
      data: {
        slug,
        title,
        mainImage,
        price,
        rating: 5,
        description,
        manufacturer,
        categoryId,
        inStock,
      },
    });

    // Record product creation snapshot in product_trends
    const totalProducts = await prisma.product.count();
    await prisma.productTrend.create({
      data: {
        productId: product.id,
        actionType: "CREATED",
        totalProducts,
      },
    });

    return response.status(201).json(product);
  } catch (error) {
    console.error("Error creating product:", error);
    return response.status(500).json({ error: "Error creating product" });
  }
}

// Method for updating existing product
async function updateProduct(request, response) {
  try {
    const { id } = request.params;
    const {
      slug,
      title,
      mainImage,
      price,
      rating,
      description,
      manufacturer,
      categoryId,
      inStock,
    } = request.body;

    // Finding a product by id
    const existingProduct = await prisma.product.findUnique({
      where: {
        id,
      },
    });

    if (!existingProduct) {
      return response.status(404).json({ error: "Product not found" });
    }

    // Updating found product
    const updatedProduct = await prisma.product.update({
      where: {
        id,
      },
      data: {
        title: title,
        mainImage: mainImage,
        slug: slug,
        price: price,
        rating: rating,
        description: description,
        manufacturer: manufacturer,
        categoryId: categoryId,
        inStock: inStock,
      },
    });

    // Record product update snapshot in product_trends
    const totalProducts = await prisma.product.count();
    await prisma.productTrend.create({
      data: {
        productId: updatedProduct.id,
        actionType: "UPDATED",
        totalProducts,
      },
    });

    return response.status(200).json(updatedProduct);
  } catch (error) {
    return response.status(500).json({ error: "Error updating product" });
  }
}

// Method for deleting a product
async function deleteProduct(request, response) {
  try {
    const { id } = request.params;

    // Check for related records in order_product table
    const relatedOrderProductItems = await prisma.customer_order_product.findMany({
      where: {
        productId: id,
      },
    });
    if (relatedOrderProductItems.length > 0) {
      return response.status(400).json({
        error: "Cannot delete product because of foreign key constraint.",
      });
    }

    await prisma.product.delete({
      where: {
        id,
      },
    });

    // Record product deletion snapshot in product_trends
    const totalProducts = await prisma.product.count();
    await prisma.productTrend.create({
      data: {
        productId: id,
        actionType: "DELETED",
        totalProducts,
      },
    });

    return response.status(204).send();
  } catch (error) {
    console.log(error);
    return response.status(500).json({ error: "Error deleting product" });
  }
}

async function searchProducts(request, response) {
  try {
    const { query } = request.query;
    if (!query) {
      return response
        .status(400)
        .json({ error: "Query parameter is required" });
    }

    const products = await prisma.product.findMany({
      where: {
        OR: [
          {
            title: {
              contains: query,
            },
          },
          {
            description: {
              contains: query,
            },
          },
        ],
      },
    });

    return response.json(products);
  } catch (error) {
    console.error("Error searching products:", error);
    return response.status(500).json({ error: "Error searching products" });
  }
}

async function getProductById(request, response) {
  const { id } = request.params;
  const product = await prisma.product.findUnique({
    where: {
      id: id,
    },
    include: {
      category: true,
    },
  });
  if (!product) {
    return response.status(404).json({ error: "Product not found" });
  }
  return response.status(200).json(product);
}

module.exports = {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
  getProductById,
};
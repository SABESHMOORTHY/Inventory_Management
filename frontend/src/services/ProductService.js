import axios from "axios";
import config from "../config"; // adjust path if needed

const API_URL = `${ config.API_BASE_URL }/products`;

export const getAllProducts = () => {
    return axios.get(API_URL);
};

export const addProduct = (product) => {
    return axios.post(API_URL, product);
};

export const updateProduct = (id, product) => {
    return axios.put(`${ API_URL }/${ id }`, product);
};

export const deleteProduct = (id) => {
    return axios.delete(`${ API_URL }/${ id }`);
};

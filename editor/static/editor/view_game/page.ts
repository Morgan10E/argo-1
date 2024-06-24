import type { Node, Edge } from "../generic/types"
import { getSerializedData } from "../generic/read_serialized_data"


const nodes = getSerializedData<Node[]>('nodes')
const edges = getSerializedData<Edge[]>('edges')


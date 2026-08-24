/**
 * DBSCAN - Density-Based Spatial Clustering of Applications with Noise
 * Based on https://en.wikipedia.org/wiki/DBSCAN
 */

export class DBSCAN {
  constructor(points, { eps = 20, minPoints = 4 } = {}) {
    this.points = points;
    this.eps = eps;
    this.minPoints = minPoints;
    this.clusters = [];
    this.lineages = [];
    this._lineageIndex = 0;
  }

  /**
   * Run the DBSCAN algorithm over the current point set.
   * Returns { clusters, lineages }.
   */
  run() {
    this.clusters = [];
    this.lineages = [];
    this._lineageIndex = 0;

    // Reset point state
    for (const p of this.points) {
      p.isVisited = false;
      p.isClustered = false;
      delete p.clusterIndex;
    }

    for (const p of this.points) {
      if (p.isVisited) continue;
      p.isVisited = true;

      const neighbours = this._neighbours(p);

      if (neighbours.length >= this.minPoints) {
        const cluster = [];
        this._expandCluster(p, neighbours, cluster);
        this.clusters.push(cluster);
        this._lineageIndex++;
      }
    }

    // Tag each point with its cluster index
    this.clusters.forEach((cluster, idx) => {
      for (const p of cluster) {
        p.clusterIndex = idx;
      }
    });

    return { clusters: this.clusters, lineages: this.lineages };
  }

  /** Expand a cluster from a seed point and its neighbours. */
  _expandCluster(point, neighbours, cluster) {
    cluster.push(point);

    this.lineages.push({
      index: this._lineageIndex,
      start: point,
      children: neighbours,
    });

    for (let i = 0; i < neighbours.length; i++) {
      const p = neighbours[i];
      if (!p.isVisited) {
        p.isVisited = true;
        const neighboursPrime = this._neighbours(p);
        if (neighboursPrime.length >= this.minPoints) {
          neighbours = neighbours.concat(neighboursPrime);

          this.lineages.push({
            index: this._lineageIndex,
            start: p,
            children: neighboursPrime,
          });
        }
      }
      if (!p.isClustered) {
        p.isClustered = true;
        cluster.push(p);
      }
    }
  }

  /** Euclidean distance between two points. */
  static dist(p1, p2) {
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /** Return all points within eps of the given point (including itself). */
  _neighbours(point) {
    return this.points.filter((p) => DBSCAN.dist(p, point) < this.eps);
  }
}
